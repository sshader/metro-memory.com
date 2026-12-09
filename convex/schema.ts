import { defineSchema, defineTable } from 'convex/server'
import { v } from 'convex/values'

export const gameMode = v.union(v.literal('coop'), v.literal('race'))

export default defineSchema({
  games: defineTable({
    city: v.string(),
    mode: gameMode,
    /** Short, shareable code used in the URL (`/ny?game=CODE`) */
    code: v.string(),
    createdBy: v.string(),
  }).index('by_code', ['code']),

  players: defineTable({
    gameId: v.id('games'),
    /** Anonymous ID generated and stored in the player's browser */
    playerId: v.string(),
    name: v.string(),
  }).index('by_game_player', ['gameId', 'playerId']),

  finds: defineTable({
    gameId: v.id('games'),
    playerId: v.string(),
    stationId: v.number(),
  })
    .index('by_game_station', ['gameId', 'stationId'])
    .index('by_game_player_station', ['gameId', 'playerId', 'stationId']),
})
