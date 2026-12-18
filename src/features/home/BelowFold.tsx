import { FeaturedCarousel } from './FeaturedCarousel'
import { FoodMenu } from './FoodMenu'
import { GuideTeaser } from './GuideTeaser'
import { InterestMosaic } from './InterestMosaic'
import { MapTeaser } from './MapTeaser'
import { PresetPlans } from './PresetPlans'
import { Stories } from './Stories'
import { WeatherNudge } from './WeatherNudge'

/** Everything under the hero, split into its own chunk so the first paint only waits for the hero. */
export default function BelowFold() {
  return (
    <>
      <InterestMosaic />
      <FeaturedCarousel />
      <Stories />
      <FoodMenu />
      <WeatherNudge />
      <PresetPlans />
      <MapTeaser />
      <GuideTeaser />
    </>
  )
}
