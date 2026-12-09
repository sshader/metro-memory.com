'use client'
import { useLocalStorageValue } from '@react-hookz/web/cjs/useLocalStorageValue'
import { useEffect } from 'react'

/**
 * Anonymous player identity: a random ID plus a nickname, both kept in
 * localStorage. `playerId` is undefined until the client has mounted.
 */
export default function usePlayerIdentity() {
  const { value: playerId, set: setPlayerId } = useLocalStorageValue<
    string | null
  >('metro-memory-player-id', {
    defaultValue: null,
    initializeWithValue: false,
  })
  const { value: name, set: setName } = useLocalStorageValue<string>(
    'metro-memory-player-name',
    { defaultValue: '', initializeWithValue: false },
  )

  useEffect(() => {
    // `undefined` means localStorage hasn't been read yet
    if (playerId === null) setPlayerId(crypto.randomUUID())
  }, [playerId, setPlayerId])

  return { playerId: playerId ?? undefined, name: name ?? '', setName }
}
