'use client'

import { useConfig } from '@/lib/configContext'
import { GameMode } from '@/lib/types'
import usePlayerIdentity from '@/lib/usePlayerIdentity'
import classNames from 'classnames'
import { useMutation } from 'convex/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { api } from '../../convex/_generated/api'
import { MODE_DESCRIPTIONS } from './JoinGameModal'
import SimpleModal, { inputClass, primaryButtonClass } from './SimpleModal'

export default function CreateGameModal({
  open,
  setOpen,
}: {
  open: boolean
  setOpen: (open: boolean) => void
}) {
  const { CITY_NAME } = useConfig()
  const router = useRouter()
  const { playerId, name: savedName, setName: saveName } = usePlayerIdentity()
  const create = useMutation(api.games.create)
  const [name, setName] = useState('')
  const [mode, setMode] = useState<GameMode>('coop')
  const [submitting, setSubmitting] = useState(false)
  useEffect(() => {
    if (savedName) setName((n) => n || savedName)
  }, [savedName])

  return (
    <SimpleModal
      open={open}
      onClose={() => setOpen(false)}
      title="Play with friends"
    >
      <form
        className="space-y-3"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!playerId || !name.trim()) return
          setSubmitting(true)
          try {
            saveName(name.trim())
            const code = await create({
              city: CITY_NAME,
              mode,
              playerId,
              name: name.trim(),
            })
            setOpen(false)
            router.push(`/${CITY_NAME}?game=${code}`)
          } finally {
            setSubmitting(false)
          }
        }}
      >
        <div className="grid grid-cols-2 gap-2">
          {(['coop', 'race'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={classNames(
                'rounded-md px-3 py-2 text-sm font-semibold ring-1 ring-inset',
                mode === m
                  ? 'bg-zinc-900 text-white ring-zinc-900'
                  : 'bg-white text-zinc-900 ring-zinc-300 hover:bg-zinc-50',
              )}
            >
              {m === 'coop' ? 'Co-op' : 'Race'}
            </button>
          ))}
        </div>
        <p className="text-center text-sm text-gray-500">
          {MODE_DESCRIPTIONS[mode]}
        </p>
        <input
          className={inputClass}
          placeholder="Your name"
          maxLength={30}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          type="submit"
          className={primaryButtonClass}
          disabled={!playerId || !name.trim() || submitting}
        >
          Create game
        </button>
      </form>
    </SimpleModal>
  )
}
