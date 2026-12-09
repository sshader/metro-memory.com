import GamePage from '@/components/GamePage'
import { LocalStoragePersistenceProvider } from '@/lib/localStoragePersistenceProvider'
import Main from '@/components/Main'
import { Provider } from '@/lib/configContext'
import { DataFeatureCollection, RoutesFeatureCollection } from '@/lib/types'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Inter } from 'next/font/google'
import 'react-circular-progressbar/dist/styles.css'
import config from './config'
import data from './data/features.json'
import routes from './data/routes.json'

const font = Inter({
  subsets: ['latin'],
  display: 'swap',
})

const fc = {
  ...data,
  features: data.features.filter((f) => !!config.LINES[f.properties.line]),
} as DataFeatureCollection

const routesFc = routes as RoutesFeatureCollection

export const metadata = config.METADATA

export default function Helsinki() {
  return (
    <Provider value={config}>
      <Main className={`${font.className} min-h-screen`}>
        <LocalStoragePersistenceProvider city="helsinki" fc={fc}>
          <GamePage fc={fc} routes={routesFc} />
        </LocalStoragePersistenceProvider>
      </Main>
    </Provider>
  )
}
