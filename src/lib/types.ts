import { FeatureCollection, LineString, MultiLineString, Point } from 'geojson'
import { MapboxOptions } from 'mapbox-gl'
import { Metadata } from 'next'

export type SortOptionType = 'order' | 'name' | 'line'

export type DataFeatureCollection = FeatureCollection<
  LineString | MultiLineString | Point,
  {
    name: string
    id?: number | null
    long_name?: string
    short_name?: string
    line?: string
  }
>

export type RoutesFeatureCollection = FeatureCollection<
  LineString | MultiLineString,
  {
    color: string
  }
>

export type DataFeature = DataFeatureCollection['features'][number]

export interface SortOption {
  name: string
  id: SortOptionType
  shortName: React.ReactNode
}

export interface Line {
  name: string
  color: string
  backgroundColor: string
  textColor: string
  order: number
}

export interface Config {
  MAP_FROM_DATA?: boolean
  GAUGE_COLORS?: 'inverted' | 'default'
  LOCALE: string
  CITY_NAME: string
  STRIPE_LINK: string
  MAP_CONFIG: MapboxOptions
  METADATA: Metadata
  LINES: { [key: string]: Line }
  BEG_THRESHOLD: number
}

export type GuessResult =
  | {
      kind: 'correct'
      matches: number[]
      alreadyFound: boolean
    }
  | {
      kind: 'wrong'
    }
export type PersistenceContextType = {
  isNewPlayer: boolean
  setIsNewPlayer: (isNewPlayer: boolean) => Promise<void>
  /** IDs of stations found in this game*/
  foundStations: number[]
  resetGame: () => Promise<void>
  /**
   * Takes in a user's input and returns which IDs (if any)
   * match.
   *
   * Also handles updating the persistence context
   */
  handleGuess: (input: string) => Promise<GuessResult>
  /** Set when playing a shared game, `null` for solo play */
  multiplayer: MultiplayerInfo | null
}

export type GameMode = 'coop' | 'race'

export type MultiplayerInfo = {
  code: string
  mode: GameMode
  myPlayerId: string
  /** Sorted by number of stations found, descending */
  players: { playerId: string; name: string; count: number }[]
}
