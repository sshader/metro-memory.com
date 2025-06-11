'use client'
import useNormalizeString from '@/hooks/useNormalizeString'
import { DataFeature, DataFeatureCollection } from '@/lib/types'
import { useLocalStorageValue } from '@react-hookz/web/cjs/useLocalStorageValue'
import Fuse from 'fuse.js'
import { createContext, useCallback, useContext } from 'react'

type GuessResult =
  | {
      kind: 'correct'
      matches: number[]
      alreadyFound: boolean
    }
  | {
      kind: 'wrong'
    }
type PersistenceContextType = {
  isNewPlayer: boolean
  foundStations: number[]
  setIsNewPlayer: (isNewPlayer: boolean) => Promise<void>
  handleGuess: (input: string) => Promise<GuessResult>
}

const PersistenceContext = createContext<PersistenceContextType>(null as any)

export const LocalStoragePersistenceProvider = ({
  city,
  fc,
  fuse,
  children,
}: {
  city: string
  fc: DataFeatureCollection
  fuse: Fuse<DataFeature>
  children: React.ReactNode
}) => {
  const { value: isNewPlayer, set: setIsNewPlayer } =
    useLocalStorageValue<boolean>(`${city}-stations-is-new-player`, {
      defaultValue: true,
      initializeWithValue: false,
    })
  const setIsNewPlayerAsync = useCallback(
    (v: boolean) => {
      setIsNewPlayer(v)
      return Promise.resolve()
    },
    [setIsNewPlayer],
  )
  const { value: foundStations, set: setFoundStations } = useLocalStorageValue<
    number[]
  >(`${city}-stations`, {
    defaultValue: [],
    initializeWithValue: false,
  })
  const normalizeString = useNormalizeString()

  const handleGuess = useCallback(
    (input: string): Promise<GuessResult> => {
      const sanitizedSearch = normalizeString(input)
      const results = fuse.search(sanitizedSearch)
      let someAlreadyFound = false
      const matches: number[] = []
      for (let i = 0; i < results.length; i++) {
        const result = results[i]
        if (
          result.matches &&
          result.matches.length &&
          result.matches.some(
            (match) =>
              // check that the match is almost the whole string
              match.indices[0][0] === 0 &&
              match.value!.length - match.indices[match.indices.length - 1][1] <
                2 &&
              Math.abs(match.value!.length - sanitizedSearch.length) < 4,
          )
        ) {
          if ((foundStations ?? []).indexOf(+result.item.id!) === -1) {
            matches.push(+result.item.id!)
          } else {
            someAlreadyFound = true
          }
        }
      }

      if (matches.length === 0 && !someAlreadyFound) {
        return Promise.resolve({ kind: 'wrong' })
      } else {
        setFoundStations([...matches, ...(foundStations ?? [])])
        setIsNewPlayer(false)
        return Promise.resolve({
          kind: 'correct',
          matches,
          alreadyFound: someAlreadyFound,
        })
      }
    },
    [foundStations, setFoundStations, setIsNewPlayer],
  )

  return (
    <PersistenceContext.Provider
      value={{
        isNewPlayer: isNewPlayer ?? false,
        foundStations: foundStations ?? [],
        setIsNewPlayer: setIsNewPlayerAsync,
        handleGuess,
      }}
    >
      {children}
    </PersistenceContext.Provider>
  )
}

const ConvexPersistenceProvider = ({
  city,
  fc,
  children,
}: {
  city: string
  fc: DataFeatureCollection
  children: React.ReactNode
}) => {
  // get convex client
  // `
  throw new Error('ConvexPersistenceProvider is not implemented')
  // const { value: isNewPlayer, set: setIsNewPlayer } =
  //   useLocalStorageValue<boolean>(`${city}-stations-is-new-player`, {
  //     defaultValue: true,
  //     initializeWithValue: false,
  //   })
  // const { value: foundStations, set: setFoundStations } = useLocalStorageValue<
  //   number[]
  // >(`${city}-stations`, {
  //   defaultValue: [],
  //   initializeWithValue: false,
  // })
  // const handleGuess = useCallback(
  //   (input: string): GuessResult => {
  //     const sanitizedSearch = normalizeString(input)
  //     const results = fuse.search(sanitizedSearch)
  //   },
  //   [fuse],
  // )
  // return (
  //   <PersistenceContext.Provider
  //     value={{
  //       isNewPlayer: isNewPlayer ?? false,
  //       foundStations: foundStations ?? [],
  //       setIsNewPlayer,
  //       handleGuess,
  //     }}
  //   >
  //     {children}
  //   </PersistenceContext.Provider>
  // )
}

export const usePersistence = () => {
  const persistence = useContext(PersistenceContext)
  if (!persistence) {
    throw new Error('usePersistence must be used within a PersistenceProvider')
  }
  return persistence
}
