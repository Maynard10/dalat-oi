import { getPlaceById } from '../../data/places'
import { formatVndFull } from '../../utils/format'
import { dayTotals, formatClock } from './plan'
import type { Trip } from './types'

const KIND_VI: Record<string, string> = {
  snack: 'Ăn vặt',
  breakfast: 'Ăn sáng',
  sight: 'Tham quan',
  lunch: 'Ăn trưa',
  coffee: 'Cà phê',
  dinner: 'Ăn tối',
  night: 'Về đêm',
  clouds: 'Săn mây',
  custom: 'Tự thêm',
}

async function fontBase64(file: string): Promise<string> {
  const res = await fetch(`${import.meta.env.BASE_URL}fonts/${file}`)
  const buf = new Uint8Array(await res.arrayBuffer())
  let bin = ''
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  return btoa(bin)
}

/** Real-text PDF (selectable, searchable) with an embedded Vietnamese font. */
export async function exportTripPdf(trip: Trip): Promise<void> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const [reg, semi] = await Promise.all([fontBase64('BeVietnamPro-Regular.ttf'), fontBase64('BeVietnamPro-SemiBold.ttf')])
  doc.addFileToVFS('BVP-R.ttf', reg)
  doc.addFont('BVP-R.ttf', 'BVP', 'normal')
  doc.addFileToVFS('BVP-S.ttf', semi)
  doc.addFont('BVP-S.ttf', 'BVP', 'bold')

  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const M = 48
  let y = M

  const ensure = (h: number) => {
    if (y + h > H - M) {
      doc.addPage()
      y = M
    }
  }

  doc.setFillColor(24, 61, 50)
  doc.rect(0, 0, W, 92, 'F')
  doc.setTextColor(250, 248, 242)
  doc.setFont('BVP', 'bold')
  doc.setFontSize(22)
  doc.text(trip.title, M, 50)
  doc.setFont('BVP', 'normal')
  doc.setFontSize(10)
  const o = trip.options
  doc.text(
    `${o.people} người · ${o.days} ngày${o.startDate ? ` · từ ${new Date(o.startDate).toLocaleDateString('vi-VN')}` : ''} · Đà Lạt Ơi!`,
    M,
    72,
  )
  y = 124
  doc.setTextColor(32, 40, 35)

  let grand = 0
  let grandGroup = 0
  trip.days.forEach((day, di) => {
    ensure(60)
    const date = o.startDate ? new Date(new Date(o.startDate).getTime() + di * 86400000).toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' }) : ''
    doc.setFont('BVP', 'bold')
    doc.setFontSize(15)
    doc.text(`Ngày ${di + 1}${date ? ` – ${date}` : ''}`, M, y)
    y += 22
    day.stops.forEach((s) => {
      const p = getPlaceById(s.placeId)
      if (!p) return
      ensure(54)
      doc.setFont('BVP', 'bold')
      doc.setFontSize(11)
      doc.text(formatClock(s.start), M, y)
      doc.text(p.name, M + 52, y)
      doc.setFont('BVP', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(86, 97, 90)
      const meta = `${KIND_VI[s.kind] ?? ''} · ${s.duration} phút · ${s.costKnown ? '' : '~'}${formatVndFull(s.cost)}/người${s.travelMin ? ` · di chuyển ~${s.travelMin} phút (ước tính)` : ''}`
      doc.text(meta, M + 52, y + 13)
      const addr = doc.splitTextToSize(p.address, W - M * 2 - 52)
      doc.text(addr, M + 52, y + 26)
      doc.setTextColor(32, 40, 35)
      y += 30 + addr.length * 11
    })
    const tot = dayTotals(day, o.people)
    grand += tot.cost
    grandGroup += tot.group
    ensure(24)
    doc.setFontSize(10)
    doc.setFont('BVP', 'bold')
    doc.text(`Chi phí ngày ${di + 1}: ${formatVndFull(tot.cost)}/người`, M, y)
    y += 28
  })

  ensure(70)
  doc.setDrawColor(221, 213, 197)
  doc.line(M, y, W - M, y)
  y += 20
  doc.setFontSize(12)
  doc.text(`Tổng ăn uống, vé: ${formatVndFull(grand)}/người · ${formatVndFull(grandGroup)} cho ${o.people} người`, M, y)
  y += 18
  doc.setFont('BVP', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(86, 97, 90)
  const note = doc.splitTextToSize(
    'Thời gian di chuyển là ước tính theo khoảng cách đường chim bay, không phải dữ liệu định tuyến thực tế. Chi phí có dấu ~ là ước tính theo loại hình khi chưa có giá từ nguồn. Chưa gồm lưu trú và thuê xe. Hãy kiểm tra giờ mở cửa trước khi đi.',
    W - M * 2,
  )
  doc.text(note, M, y)

  doc.save(`lich-trinh-da-lat-${o.days}-ngay.pdf`)
}
