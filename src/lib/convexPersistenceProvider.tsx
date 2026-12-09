'use client'
import JoinGameModal from '@/components/JoinGameModal'
import { useMutation, useQuery } from 'convex/react'
import { useRouter } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { api } from '../../convex/_generated/api'
import { PersistenceContext } from './persistenceContext'
import {
  DataFeatureCollection,
  GuessResult,
  PersistenceContextType,
} from './types'
import usePlayerIdentity from './usePlayerIdentity'
import useStationSearch from './useStationSearch'

export const ConvexPersistenceProvider = ({
  city,
  code,
  fc,
  children,
}: {
  city: string
  code: string
  fc: DataFeatureCollection
  children: React.ReactNode
}) => {
  const router = useRouter()
  const search = useStationSearch(fc)
  const { playerId, name, setName } = usePlayerIdentity()
  const data = useQuery(api.games.get, { code })
  const join = useMutation(api.games.join)
  const recordFinds = useMutation(api.games.recordFinds)

  const game = data?.game
  const me = data?.players.find((p) => p.playerId === playerId)

  const foundStations = useMemo(() => {
    if (!data) return []
    const finds =
      data.game.mode === 'race'
        ? data.finds.filter((f) => f.playerId === playerId)
        : data.finds
    return finds.map((f) => f.stationId)
  }, [data, playerId])

  const players = useMemo(() => {
    if (!data) return []
    const counts = new Map<string, number>()
    for (const f of data.finds) {
      counts.set(f.playerId, (counts.get(f.playerId) ?? 0) + 1)
    }
    return data.players
      .map((p) => ({ ...p, count: counts.get(p.playerId) ?? 0 }))
      .sort((a, b) => b.count - a.count)
  }, [data])

  const handleGuess = useCallback(
    async (input: string): Promise<GuessResult> => {
      if (!game || !playerId) return { kind: 'wrong' }
      const ids = search(input)
      if (ids.length === 0) return { kind: 'wrong' }
      const { newIds, alreadyFound } = await recordFinds({
        gameId: game._id,
        playerId,
        stationIds: ids,
      })
      return { kind: 'correct', matches: newIds, alreadyFound }
    },
    [game, playerId, search, recordFinds],
  )

  const leaveGame = useCallback(async () => {
    router.push(`/${city}`)
  }, [router, city])

  const value: PersistenceContextType = useMemo(
    () => ({
      // The join modal replaces the intro modal in multiplayer games
      isNewPlayer: false,
      setIsNewPlayer: async () => {},
      foundStations,
      handleGuess,
      resetGame: leaveGame,
      multiplayer:
        game && playerId
          ? { code: game.code, mode: game.mode, myPlayerId: playerId, players }
          : null,
    }),
    [foundStations, handleGuess, leaveGame, game, playerId, players],
  )

  return (
    <PersistenceContext.Provider value={value}>
      {children}
      <JoinGameModal
        open={data === null || (!!data && !!playerId && !me)}
        notFound={data === null}
        mode={game?.mode}
        defaultName={name}
        onLeave={leaveGame}
        onJoin={async (newName) => {
          if (!game || !playerId) return
          setName(newName)
          await join({ gameId: game._id, playerId, name: newName })
        }}
      />
    </PersistenceContext.Provider>
  )
}
