'use client'

import { MultiplayerInfo } from '@/lib/types'
import classNames from 'classnames'
import { useState } from 'react'

export default function MultiplayerPanel({
  multiplayer,
  totalStations,
  className,
}: {
  multiplayer: MultiplayerInfo
  totalStations: number
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const { code, mode, players, myPlayerId } = multiplayer

  return (
    <div className={classNames('text-sm text-zinc-700', className)}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-bold text-zinc-900">
          {mode === 'coop' ? 'Co-op' : 'Race'} · {code}
        </span>
        <button
          className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-semibold text-white hover:bg-zinc-700"
          onClick={() => {
            navigator.clipboard.writeText(window.location.href)
            setCopied(true)
            setTimeout(() => setCopied(false), 1500)
          }}
        >
          {copied ? 'Copied!' : 'Copy invite link'}
        </button>
      </div>
      <ul className="space-y-1">
        {players.map((p, i) => (
          <li key={p.playerId} className="flex justify-between">
            <span
              className={classNames({
                'font-semibold': p.playerId === myPlayerId,
              })}
            >
              {mode === 'race' && `${i + 1}. `}
              {p.name}
              {p.playerId === myPlayerId && ' (you)'}
            </span>
            <span className="tabular-nums text-zinc-500">
              {p.count}
              {mode === 'race' &&
                ` · ${Math.round((p.count / totalStations) * 100)}%`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
