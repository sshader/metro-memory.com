'use client'
import useNormalizeString from '@/hooks/useNormalizeString'
import Fuse from 'fuse.js'
import { useCallback, useMemo } from 'react'
import { DataFeature, DataFeatureCollection } from './types'

/**
 * Returns a function mapping a user's guess to the IDs of every station it
 * matches (whether or not it has already been found).
 */
export default function useStationSearch(fc: DataFeatureCollection) {
  const normalizeString = useNormalizeString()

  const fuse = useMemo(
    () =>
      new Fuse<DataFeature>(fc.features, {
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
      }),
    [fc, normalizeString],
  )

  return useCallback(
    (input: string): number[] => {
      const sanitizedSearch = normalizeString(input)
      const ids: number[] = []
      for (const result of fuse.search(sanitizedSearch)) {
        if (
          result.matches?.some(
            (match) =>
              // check that the match is almost the whole string
              match.indices[0][0] === 0 &&
              match.value!.length - match.indices[match.indices.length - 1][1] <
                2 &&
              Math.abs(match.value!.length - sanitizedSearch.length) < 4,
          )
        ) {
          ids.push(+result.item.id!)
        }
      }
      return ids
    },
    [fuse, normalizeString],
  )
}
