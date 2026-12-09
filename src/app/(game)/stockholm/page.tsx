import data from './data/features.json'
import 'mapbox-gl/dist/mapbox-gl.css'
import 'react-circular-progressbar/dist/styles.css'
import { DataFeatureCollection } from '@/lib/types'
import config from './config'
import GamePage from '@/components/GamePage'
import { LocalStoragePersistenceProvider } from '@/lib/localStoragePersistenceProvider'
import { Provider } from '@/lib/configContext'
import { Cabin } from 'next/font/google'

const font = Cabin({
  weight: ['400', '700'],
  style: ['normal'],
  subsets: ['latin'],
  display: 'swap',
})

const fc = {
  ...data,
  features: data.features.filter((f) => !!config.LINES[f.properties.line]),
} as DataFeatureCollection

export const metadata = config.METADATA

export default function Stockholm() {
  return (
    <Provider value={config}>
      <main className={font.className}>
        <LocalStoragePersistenceProvider city="stockholm" fc={fc}>
          <GamePage fc={fc} />
        </LocalStoragePersistenceProvider>
      </main>
    </Provider>
  )
}
