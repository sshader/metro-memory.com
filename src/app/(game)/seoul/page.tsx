import data from './data/features.json'
import 'mapbox-gl/dist/mapbox-gl.css'
import 'react-circular-progressbar/dist/styles.css'
import { DataFeatureCollection } from '@/lib/types'
import config from './config'
import GamePage from '@/components/GamePage'
import { LocalStoragePersistenceProvider } from '@/lib/localStoragePersistenceProvider'
import { Provider } from '@/lib/configContext'
import { Noto_Sans_KR } from 'next/font/google'

const font = Noto_Sans_KR({
  weight: ['400', '700'],
  style: ['normal'],
  display: 'swap',
  subsets: ['latin'],
})

const fc = {
  ...data,
  features: data.features.filter((f) => !!config.LINES[f.properties.line]),
} as DataFeatureCollection

export const metadata = config.METADATA

export default function Seoul() {
  return (
    <Provider value={config}>
      <main className={font.className}>
        <LocalStoragePersistenceProvider city="seoul" fc={fc}>
          <GamePage fc={fc} />
        </LocalStoragePersistenceProvider>
      </main>
    </Provider>
  )
}
