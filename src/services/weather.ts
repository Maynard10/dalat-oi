import { useEffect, useState } from 'react'

export interface Weather {
  current: { temp: number; code: number; humidity: number; wind: number; isDay: boolean; time: string }
  daily: { date: string; code: number; max: number; min: number; rainChance: number }[]
  rainChanceToday: number
}

const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=11.9404&longitude=108.4583&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FBangkok&forecast_days=7'

const CACHE_KEY = 'dalatoi:weather'
/** Open-Meteo updates its model hourly; 30 minutes keeps it fresh without repeat calls on every page. */
const TTL = 30 * 60 * 1000
/** If the API is down, the last forecast is still shown (with its own 'updated at' time) for up to 6 hours. */
const STALE_MAX = 6 * 60 * 60 * 1000

function readCache(): { at: number; data: Weather } | null {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')
    return c && typeof c.at === 'number' && c.data?.current ? c : null
  } catch {
    return null
  }
}

let inflight: Promise<Weather> | null = null

export async function fetchWeather(): Promise<Weather> {
  const cached = readCache()
  if (cached && Date.now() - cached.at < TTL) return cached.data
  inflight ??= (async () => {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 8000)
    try {
      const res = await fetch(URL, { signal: ctrl.signal })
      if (!res.ok) throw new Error(`weather ${res.status}`)
      const j = await res.json()
      const data: Weather = {
        current: {
          temp: j.current.temperature_2m,
          code: j.current.weather_code,
          humidity: j.current.relative_humidity_2m,
          wind: j.current.wind_speed_10m,
          isDay: j.current.is_day === 1,
          time: j.current.time,
        },
        daily: j.daily.time.map((date: string, i: number) => ({
          date,
          code: j.daily.weather_code[i],
          max: j.daily.temperature_2m_max[i],
          min: j.daily.temperature_2m_min[i],
          rainChance: j.daily.precipitation_probability_max[i] ?? 0,
        })),
        rainChanceToday: j.daily.precipitation_probability_max[0] ?? 0,
      }
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }))
      } catch {
        /* storage full or blocked: still return the data */
      }
      return data
    } catch (e) {
      if (cached && Date.now() - cached.at < STALE_MAX) return cached.data
      throw e
    } finally {
      clearTimeout(timer)
      inflight = null
    }
  })()
  return inflight
}

export function useWeather() {
  const [state, setState] = useState<{ data: Weather | null; error: boolean; loading: boolean }>({
    data: null,
    error: false,
    loading: true,
  })
  useEffect(() => {
    let alive = true
    fetchWeather()
      .then((data) => alive && setState({ data, error: false, loading: false }))
      .catch(() => alive && setState({ data: null, error: true, loading: false }))
    return () => {
      alive = false
    }
  }, [])
  return state
}

/** WMO weather codes → short Vietnamese / English description. */
export function describeCode(code: number, lang: 'vi' | 'en' = 'vi'): string {
  const table: [number[], string, string][] = [
    [[0], 'Trời quang', 'Clear'],
    [[1], 'Ít mây', 'Mostly clear'],
    [[2], 'Có mây', 'Partly cloudy'],
    [[3], 'Nhiều mây', 'Overcast'],
    [[45, 48], 'Sương mù', 'Fog'],
    [[51, 53, 55, 56, 57], 'Mưa phùn', 'Drizzle'],
    [[61, 63, 66, 80, 81], 'Mưa', 'Rain'],
    [[65, 67, 82], 'Mưa to', 'Heavy rain'],
    [[71, 73, 75, 77, 85, 86], 'Tuyết', 'Snow'],
    [[95, 96, 99], 'Dông', 'Thunderstorm'],
  ]
  const row = table.find(([codes]) => codes.includes(code))
  return row ? (lang === 'en' ? row[2] : row[1]) : lang === 'en' ? 'Unsettled' : 'Thay đổi'
}

export type WeatherMood = 'rain' | 'cold' | 'fog' | 'sunny' | 'mild'

export function weatherMood(w: Weather): WeatherMood {
  const c = w.current.code
  if (c >= 51 || w.rainChanceToday >= 60) return 'rain'
  if (c === 45 || c === 48) return 'fog'
  if (w.current.temp <= 15) return 'cold'
  if (c <= 1) return 'sunny'
  return 'mild'
}
