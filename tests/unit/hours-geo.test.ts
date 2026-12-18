import { describe, expect, it } from 'vitest'
import { distanceKm, estimateTravelMinutes } from '../../src/utils/geo'
import { dalatMinutesNow, isWithinHours } from '../../src/utils/hours'
import { directionsUrl, routeUrl } from '../../src/utils/maps'

describe('hours', () => {
  it('handles normal ranges', () => {
    expect(isWithinHours({ open: '07:00', close: '22:00' }, 8 * 60)).toBe(true)
    expect(isWithinHours({ open: '07:00', close: '22:00' }, 23 * 60)).toBe(false)
  })
  it('handles ranges past midnight', () => {
    expect(isWithinHours({ open: '17:00', close: '02:00' }, 60)).toBe(true)
    expect(isWithinHours({ open: '17:00', close: '02:00' }, 12 * 60)).toBe(false)
  })
  it('uses Đà Lạt time (UTC+7)', () => {
    expect(dalatMinutesNow(new Date('2026-01-01T00:30:00Z'))).toBe(7 * 60 + 30)
  })
})

describe('geo', () => {
  const lake = { lat: 11.9450803, lng: 108.4487222 }
  const station = { lat: 11.9416, lng: 108.4547 }
  it('computes plausible distances', () => {
    const d = distanceKm(lake, station)
    expect(d).toBeGreaterThan(0.5)
    expect(d).toBeLessThan(1.2)
  })
  it('estimates longer travel when walking', () => {
    expect(estimateTravelMinutes(lake, station, 'walk')).toBeGreaterThan(estimateTravelMinutes(lake, station, 'motorbike'))
  })
  it('builds Google Maps URLs', () => {
    expect(directionsUrl(lake)).toContain('destination=11.9450803,108.4487222')
    const r = routeUrl([lake, station, lake])
    expect(r).toContain('origin=')
    expect(r).toContain('waypoints=')
  })
})
