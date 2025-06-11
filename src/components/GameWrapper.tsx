'use client'
import useNormalizeString from '@/hooks/useNormalizeString'
import { LocalStoragePersistenceProvider } from '@/hooks/usePersistence'
import { DataFeatureCollection, RoutesFeatureCollection } from '@/lib/types'
import Fuse from 'fuse.js'
import { useMemo } from 'react'
import GamePage from './GamePage'

export default function GameWrapper({
  city,
  fc,
  routes,
}: {
  city: string
  fc: DataFeatureCollection
  routes?: RoutesFeatureCollection
}) {
  const normalizeString = useNormalizeString()
  const fuse = useMemo(() => {
    return new Fuse(fc.features, {
      includeScore: true,
      includeMatches: true,
      keys: [
        'properties.name',
        'properties.long_name',
        'properties.short_name',
        'properties.alternate_names',
      ],
      minMatchCharLength: 2,
      threshold: 0.15,
      distance: 10,
      getFn: (obj, path) => {
        const value = Fuse.config.getFn(obj, path)
        if (value === undefined) {
          return ''
        } else if (Array.isArray(value)) {
          return value.map((el) => normalizeString(el))
        } else {
          return normalizeString(value as string)
        }
      },
    })
  }, [fc, normalizeString])
  return (
    <LocalStoragePersistenceProvider city={city} fc={fc} fuse={fuse}>
      <GamePage fc={fc} routes={routes} />
    </LocalStoragePersistenceProvider>
  )
}
