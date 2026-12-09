'use client'
import { useLocalStorageValue } from '@react-hookz/web/cjs/useLocalStorageValue'
import { useCallback, useMemo } from 'react'
import { PersistenceContext } from './persistenceContext'
import { DataFeatureCollection, GuessResult } from './types'
import useStationSearch from './useStationSearch'

export const LocalStoragePersistenceProvider = ({
  city,
  fc,
  children,
}: {
  city: string
  fc: DataFeatureCollection
  children: React.ReactNode
}) => {
  const search = useStationSearch(fc)
  const { value: isNewPlayer, set: setIsNewPlayer } =
    useLocalStorageValue<boolean>(`${city}-stations-is-new-player`, {
      defaultValue: true,
      initializeWithValue: false,
    })
  const { value: foundStations, set: setFoundStations } = useLocalStorageValue<
    number[]
  >(`${city}-stations`, {
    defaultValue: [],
    initializeWithValue: false,
  })

  const handleGuess = useCallback(
    async (input: string): Promise<GuessResult> => {
      const found = foundStations ?? []
      const ids = search(input)
      if (ids.length === 0) return { kind: 'wrong' }
      const matches = ids.filter((id) => !found.includes(id))
      setFoundStations([...matches, ...found])
      setIsNewPlayer(false)
      return {
        kind: 'correct',
        matches,
        alreadyFound: matches.length < ids.length,
      }
    },
    [search, foundStations, setFoundStations, setIsNewPlayer],
  )

  const value = useMemo(
    () => ({
      isNewPlayer: isNewPlayer ?? false,
      setIsNewPlayer: async (v: boolean) => setIsNewPlayer(v),
      foundStations: foundStations ?? [],
      handleGuess,
      resetGame: async () => {
        setFoundStations([])
        setIsNewPlayer(true)
      },
      multiplayer: null,
    }),
    [isNewPlayer, setIsNewPlayer, foundStations, setFoundStations, handleGuess],
  )

  return (
    <PersistenceContext.Provider value={value}>
      {children}
    </PersistenceContext.Provider>
  )
}
