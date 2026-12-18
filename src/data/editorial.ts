import type { Interest, Pace } from '../features/planner/types'

/** Editorial stories for "Có một Đà Lạt rất khác". Original copy; links go to real filters. */
export const STORIES = [
  {
    id: 'bien-may',
    image: 'cloud-sea',
    title: { vi: 'Một buổi sáng giữa biển mây', en: 'A morning above the clouds' },
    body: {
      vi: 'Mây ở Đà Lạt thường xuất hiện rõ nhất từ khoảng 5 giờ đến 7 giờ sáng, nhiều hơn vào mùa mưa và đầu mùa khô. Đặt báo thức thật sớm, mặc ấm, đi chậm trên những con đường đèo còn ướt sương, rồi chờ mặt trời nhô lên sau những triền đồi phía đông.',
      en: 'Clouds settle over the valleys roughly between 5 and 7 a.m., most often in the rainy season and early dry season. Set an early alarm, dress warm, ride slowly on dewy roads and wait for the sun over the eastern hills.',
    },
    link: '/kham-pha?danh-muc=viewpoint',
    linkLabel: { vi: 'Những điểm săn mây', en: 'Cloud-hunting spots' },
  },
  {
    id: 'rung-thong',
    image: 'pine-path',
    title: { vi: 'Những quán cà phê nằm sâu trong rừng thông', en: 'Cafés deep in the pines' },
    body: {
      vi: 'Có những quán phải đi qua một đoạn dốc đất, vài khúc cua và mùi nhựa thông mới tới. Đổi lại là một góc ngồi nhìn thẳng ra đồi, tiếng gió lùa qua tán lá và ly cà phê nóng giữa buổi chiều se lạnh.',
      en: 'Some cafés sit at the end of a dirt slope and a few bends that smell of pine resin. The reward: a seat facing the hills, wind in the needles and a hot cup on a cool afternoon.',
    },
    link: '/kham-pha?danh-muc=cafe',
    linkLabel: { vi: 'Cà phê view đồi thông', en: 'Pine-view cafés' },
  },
  {
    id: 'di-tron',
    image: 'villa-ivy',
    title: { vi: 'Đà Lạt cho những ngày muốn đi trốn', en: 'Đà Lạt for the days you need to disappear' },
    body: {
      vi: 'Không cần lịch trình dày đặc. Một căn phòng có cửa sổ nhìn ra vườn, buổi sáng đi bộ quanh hồ, trưa ngủ một giấc dài và tối ăn một nồi lẩu nóng. Thành phố này hợp với nhịp chậm hơn bạn tưởng.',
      en: 'No packed schedule needed. A room facing a garden, a morning walk around the lake, a long nap and a steaming hotpot at night. The city suits a slower pace than you think.',
    },
    link: '/lich-trinh?nhip=relaxed',
    linkLabel: { vi: 'Lịch trình thong thả', en: 'A slow itinerary' },
  },
  {
    id: 'con-doc',
    image: 'villa-street',
    title: { vi: 'Những con dốc ít người biết', en: 'The quiet slopes' },
    body: {
      vi: 'Rời trục đường chính vài trăm mét là gặp những biệt thự mái ngói đỏ từ thời Pháp, hàng rào dã quỳ và những bậc thang nhỏ nối hai con phố. Đi bộ là cách tốt nhất để thấy chúng.',
      en: 'A few hundred metres off the main roads you find red-roofed French-era villas, wild sunflower hedges and little stairways linking streets. Walking is the best way to see them.',
    },
    link: '/kham-pha?danh-muc=attraction&loai=heritage',
    linkLabel: { vi: 'Kiến trúc cổ', en: 'Heritage architecture' },
  },
  {
    id: 'mua-mua',
    image: 'tea-fog',
    title: { vi: 'Đà Lạt mùa mưa', en: 'Đà Lạt in the rainy season' },
    body: {
      vi: 'Từ khoảng tháng 5 đến tháng 10, chiều nào cũng có thể đổ mưa. Sáng thường trong, đồi chè và rừng thông xanh hơn, sương giăng dày hơn. Hãy đi chơi ngoài trời buổi sáng, chiều trốn mưa trong một quán quen.',
      en: 'From about May to October, afternoons often bring rain. Mornings tend to be clear, tea hills greener and fog thicker. Go outdoors early, then shelter in a café when the rain comes.',
    },
    link: '/thoi-tiet',
    linkLabel: { vi: 'Xem thời tiết hôm nay', en: "Today's weather" },
  },
] as const

/** "Hôm nay ăn gì?" — signature dishes, each linked to eateries tagged with that dish. */
export const DISHES = [
  {
    sub: 'banh-can',
    image: 'dish-banh-can',
    name: { vi: 'Bánh căn', en: 'Bánh căn' },
    note: { vi: 'Đổ khuôn đất, chấm xíu mại nóng. Ngon nhất vào sáng sớm.', en: 'Clay-mould rice cakes with hot meatball broth. Best at dawn.' },
  },
  {
    sub: 'banh-mi-xiu-mai',
    image: 'dish-banh-mi',
    name: { vi: 'Bánh mì xíu mại', en: 'Meatball bánh mì' },
    note: { vi: 'Bẻ bánh mì chấm vào chén xíu mại, bữa sáng quen của người Đà Lạt.', en: 'Bread dipped in a bowl of meatballs — a local breakfast.' },
  },
  {
    sub: 'lau-ga-la-e',
    image: 'dish-lau',
    name: { vi: 'Lẩu gà lá é', en: 'Chicken hotpot with lá é' },
    note: { vi: 'Lá é thơm nồng, nước lẩu chua cay, hợp với tối lạnh.', en: 'Fragrant lá é leaves in a tangy broth for cold nights.' },
  },
  {
    sub: 'lau-bo',
    image: 'dish-lau-bo',
    name: { vi: 'Lẩu bò', en: 'Beef hotpot' },
    note: { vi: 'Nồi lẩu bò sôi giữa bàn, thêm rau cải và bánh mì.', en: 'A bubbling beef hotpot with greens and bread.' },
  },
  {
    sub: 'banh-trang-nuong',
    image: 'dish-banh-trang-nuong',
    name: { vi: 'Bánh tráng nướng', en: 'Grilled rice paper' },
    note: { vi: 'Nướng trên than hồng, giòn rụm, món ăn vặt buổi tối.', en: 'Crisped over charcoal, the evening street snack.' },
  },
  {
    sub: 'nem-nuong',
    image: 'dish-nem-nuong-2',
    name: { vi: 'Nem nướng', en: 'Grilled pork rolls' },
    note: { vi: 'Cuốn với rau, chả ram và nước chấm sệt đặc trưng.', en: 'Rolled with herbs, crispy rolls and a thick dipping sauce.' },
  },
  {
    sub: 'bbq',
    image: 'dish-nem-nuong',
    name: { vi: 'Nướng & BBQ', en: 'BBQ' },
    note: { vi: 'Ngồi quanh bếp than, vừa nướng vừa sưởi ấm.', en: 'Gather around a charcoal grill and keep warm.' },
  },
  {
    sub: 'an-khuya',
    image: 'lake-dusk',
    name: { vi: 'Ăn khuya', en: 'Late-night eats' },
    note: { vi: 'Sữa đậu nành nóng, chè, bánh ướt: những quán mở đến khuya.', en: 'Hot soy milk, sweet soups and noodles open late.' },
  },
] as const

export interface PresetPlan {
  id: string
  title: { vi: string; en: string }
  blurb: { vi: string; en: string }
  days: number
  pace: Pace
  interests: Interest[]
  budget: number
}

export const PRESET_PLANS: PresetPlan[] = [
  { id: '1-ngay', title: { vi: 'Đà Lạt 1 ngày', en: 'One day' }, blurb: { vi: 'Hồ, chợ, một quán cà phê đẹp và bữa tối nóng hổi.', en: 'Lake, market, a café and a warm dinner.' }, days: 1, pace: 'balanced', interests: ['food', 'coffee', 'explore', 'photo'], budget: 500_000 },
  { id: '2n1d', title: { vi: '2 ngày 1 đêm', en: '2 days, 1 night' }, blurb: { vi: 'Thêm một buổi săn mây và một đêm ở chợ.', en: 'Add a cloud sunrise and a night at the market.' }, days: 2, pace: 'balanced', interests: ['food', 'coffee', 'clouds', 'night'], budget: 550_000 },
  { id: '3n2d', title: { vi: '3 ngày 2 đêm', en: '3 days, 2 nights' }, blurb: { vi: 'Đủ thời gian cho thác, đồi chè và các quán quen.', en: 'Time for waterfalls, tea hills and local haunts.' }, days: 3, pace: 'balanced', interests: ['food', 'coffee', 'nature', 'photo', 'clouds'], budget: 600_000 },
  { id: '4n3d', title: { vi: '4 ngày 3 đêm', en: '4 days, 3 nights' }, blurb: { vi: 'Khám phá ra ngoại ô mà không vội vàng.', en: 'Reach the outskirts without rushing.' }, days: 4, pace: 'relaxed', interests: ['food', 'coffee', 'nature', 'explore', 'clouds'], budget: 600_000 },
  { id: 'cap-doi', title: { vi: 'Cho cặp đôi', en: 'For couples' }, blurb: { vi: 'Hoàng hôn, vườn hoa và một bữa tối ấm cúng.', en: 'Sunsets, gardens and a cosy dinner.' }, days: 2, pace: 'relaxed', interests: ['photo', 'coffee', 'relax', 'food'], budget: 800_000 },
  { id: 'nhom-ban', title: { vi: 'Cho nhóm bạn', en: 'For friends' }, blurb: { vi: 'Săn mây, BBQ và chơi đêm.', en: 'Cloud hunting, BBQ and nights out.' }, days: 3, pace: 'packed', interests: ['clouds', 'food', 'night', 'photo'], budget: 500_000 },
  { id: 'tiet-kiem', title: { vi: 'Tiết kiệm', en: 'On a budget' }, blurb: { vi: 'Nhiều điểm miễn phí, ăn quán địa phương.', en: 'Free sights and local eateries.' }, days: 3, pace: 'balanced', interests: ['food', 'nature', 'explore'], budget: 250_000 },
  { id: 'thien-nhien', title: { vi: 'Thích thiên nhiên', en: 'Nature lovers' }, blurb: { vi: 'Rừng thông, thác nước và đồi chè.', en: 'Pine forests, waterfalls and tea hills.' }, days: 3, pace: 'balanced', interests: ['nature', 'clouds', 'photo', 'coffee'], budget: 500_000 },
]

/** Practical guide (cẩm nang) — general, non-perishable advice in our own words. */
export const GUIDE = [
  {
    id: 'thoi-diem',
    title: { vi: 'Nên đi Đà Lạt vào lúc nào?', en: 'When to go' },
    body: {
      vi: 'Mùa khô (khoảng tháng 11 đến tháng 4) trời trong, se lạnh và nhiều hoa, đặc biệt mai anh đào nở quanh tháng 1–2 và dã quỳ vàng quanh tháng 11. Mùa mưa (tháng 5 đến tháng 10) vắng khách, giá phòng mềm hơn, mây nhiều nhưng chiều hay mưa. Tránh dịp lễ, Tết nếu bạn không thích đông.',
      en: 'The dry season (about November to April) is clear, cool and full of flowers; cherry blossoms around January–February and wild sunflowers around November. The rainy season (May to October) is quieter and cheaper, cloudier, with frequent afternoon rain. Avoid public holidays if you dislike crowds.',
    },
  },
  {
    id: 'di-chuyen',
    title: { vi: 'Đến và đi lại', en: 'Getting there and around' },
    body: {
      vi: 'Sân bay Liên Khương cách trung tâm khoảng 30 km, có xe buýt sân bay và taxi. Từ TP.HCM có nhiều nhà xe giường nằm chạy đêm. Trong thành phố, thuê xe máy là linh hoạt nhất; dốc nhiều nên hãy kiểm tra phanh. Taxi và xe công nghệ hoạt động trong trung tâm.',
      en: 'Liên Khương airport is about 30 km from the centre, with airport buses and taxis. Overnight sleeper buses run from Hồ Chí Minh City. Renting a motorbike is the most flexible way around; check the brakes, the hills are steep. Taxis and ride-hailing work in the centre.',
    },
  },
  {
    id: 'mac-gi',
    title: { vi: 'Mang theo gì?', en: 'What to pack' },
    body: {
      vi: 'Áo khoác ấm (sáng sớm và tối có thể xuống dưới 15°C), áo mưa mỏng, giày bám tốt cho đường dốc và đường đất, kem chống nắng vì nắng cao nguyên khá gắt dù trời mát.',
      en: 'A warm jacket (early mornings and nights can drop below 15°C), a light raincoat, grippy shoes for slopes and dirt paths, and sunscreen — the highland sun is strong even when it feels cool.',
    },
  },
  {
    id: 'an-toan',
    title: { vi: 'Lưu ý an toàn', en: 'Staying safe' },
    body: {
      vi: 'Đi săn mây trên đèo lúc trời tối cần bật đèn, đi chậm và mặc đồ phản quang. Ở thác nước, không vượt rào hay leo lên đá trơn. Hỏi giá trước khi gọi món ở chợ đêm và giữ đồ cá nhân ở nơi đông người.',
      en: 'For pre-dawn cloud hunting on mountain roads, use lights, ride slowly and wear something reflective. At waterfalls, stay behind barriers and off slippery rocks. Ask prices before ordering at the night market and mind your belongings in crowds.',
    },
  },
  {
    id: 'ton-trong',
    title: { vi: 'Đi chơi có trách nhiệm', en: 'Travel kindly' },
    body: {
      vi: 'Không bẻ hoa, hái cây ở vườn hay đồi chè khi chưa được phép. Mang rác về khi cắm trại. Nhiều điểm check-in nằm trong vườn tư nhân, hãy hỏi chủ vườn và trả phí nếu có.',
      en: "Don't pick flowers or tea without permission. Take your rubbish home when camping. Many photo spots are on private farms, so ask the owner and pay the fee if there is one.",
    },
  },
] as const
