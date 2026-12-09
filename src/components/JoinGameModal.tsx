'use client'

import { GameMode } from '@/lib/types'
import { useEffect, useState } from 'react'
import SimpleModal, {
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from './SimpleModal'

export const MODE_DESCRIPTIONS: Record<GameMode, string> = {
  coop: 'Co-op: everyone fills in the same map together.',
  race: 'Race: each player has their own map. Most stations wins.',
}

export default function JoinGameModal({
  open,
  notFound,
  mode,
  defaultName,
  onJoin,
  onLeave,
}: {
  open: boolean
  notFound: boolean
  mode?: GameMode
  defaultName: string
  onJoin: (name: string) => Promise<void>
  onLeave: () => void
}) {
  const [name, setName] = useState(defaultName)
  const [submitting, setSubmitting] = useState(false)
  useEffect(() => {
    if (defaultName) setName((n) => n || defaultName)
  }, [defaultName])

  if (notFound) {
    return (
      <SimpleModal open={open} onClose={onLeave} title="Game not found">
        <p className="mb-4 text-center text-sm text-gray-500">
          Check the link, or start a new game.
        </p>
        <button className={primaryButtonClass} onClick={onLeave}>
          Play solo
        </button>
      </SimpleModal>
    )
  }

  return (
    // Closing without a name isn't allowed: you must join or leave.
    <SimpleModal open={open} onClose={() => {}} title="Join game">
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!name.trim()) return
          setSubmitting(true)
          try {
            await onJoin(name.trim())
          } finally {
            setSubmitting(false)
          }
        }}
      >
        {mode && (
          <p className="text-center text-sm text-gray-500">
            {MODE_DESCRIPTIONS[mode]}
          </p>
        )}
        <input
          className={inputClass}
          placeholder="Your name"
          maxLength={30}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />
        <button
          type="submit"
          className={primaryButtonClass}
          disabled={!name.trim() || submitting}
        >
          Join
        </button>
        <button
          type="button"
          className={secondaryButtonClass}
          onClick={onLeave}
        >
          Play solo instead
        </button>
      </form>
    </SimpleModal>
  )
}
