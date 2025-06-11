import GameWrapper from '@/components/GameWrapper'
import { Provider } from '@/lib/configContext'
import { DataFeatureCollection } from '@/lib/types'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Inter } from 'next/font/google'
import 'react-circular-progressbar/dist/styles.css'
import config from './config'
import data from './data/features.json'

const font = Inter({
  subsets: ['latin'],
  display: 'swap',
})

const fc = {
  ...data,
  features: data.features.filter((f) => !!config.LINES[f.properties.line]),
} as DataFeatureCollection

export const metadata = config.METADATA

export default function NY() {
  return (
    <Provider value={config}>
      <main className={font.className}>
        <GameWrapper city="ny" fc={fc} />
      </main>
    </Provider>
  )
}
