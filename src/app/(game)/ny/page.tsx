import GamePage from '@/components/GamePage'
import { Provider } from '@/lib/configContext'
import ConvexClientProvider from '@/lib/convexClientProvider'
import { ConvexPersistenceProvider } from '@/lib/convexPersistenceProvider'
import { LocalStoragePersistenceProvider } from '@/lib/localStoragePersistenceProvider'
import { DataFeatureCollection } from '@/lib/types'
import 'mapbox-gl/dist/mapbox-gl.css'
import Main from '@/components/Main'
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

export default function NY({
  searchParams,
}: {
  searchParams: { game?: string }
}) {
  const code = searchParams.game
  const game = <GamePage fc={fc} allowMultiplayer />
  return (
    <Provider value={config}>
      <ConvexClientProvider>
        <Main className={`${font.className} min-h-screen`}>
          {code ? (
            // Keyed so switching games resets all per-game state
            <ConvexPersistenceProvider key={code} city="ny" code={code} fc={fc}>
              {game}
            </ConvexPersistenceProvider>
          ) : (
            <LocalStoragePersistenceProvider city="ny" fc={fc}>
              {game}
            </LocalStoragePersistenceProvider>
          )}
        </Main>
      </ConvexClientProvider>
    </Provider>
  )
}
