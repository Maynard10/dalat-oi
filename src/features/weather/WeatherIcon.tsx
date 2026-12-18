import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Moon, Snowflake, Sun } from 'lucide-react'

export function WeatherIcon({ code, isDay = true, className = 'h-5 w-5' }: { code: number; isDay?: boolean; className?: string }) {
  const p = { className, strokeWidth: 1.6, 'aria-hidden': true }
  if (code === 0 || code === 1) return isDay ? <Sun {...p} /> : <Moon {...p} />
  if (code === 2) return <CloudSun {...p} />
  if (code === 3) return <Cloud {...p} />
  if (code === 45 || code === 48) return <CloudFog {...p} />
  if (code >= 51 && code <= 57) return <CloudDrizzle {...p} />
  if (code >= 71 && code <= 86 && ![80, 81, 82].includes(code)) return <Snowflake {...p} />
  if (code >= 95) return <CloudLightning {...p} />
  return <CloudRain {...p} />
}
