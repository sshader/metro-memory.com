import { ConvexError, v } from 'convex/values'
import { Doc, Id } from './_generated/dataModel'
import { mutation, query, QueryCtx } from './_generated/server'
import { gameMode } from './schema'

const MAX_NAME_LENGTH = 30
const MAX_STATIONS_PER_GUESS = 50

// No ambiguous characters (0/O, 1/I/L)
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const randomCode = () =>
  Array.from(
    { length: 6 },
    () => CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)],
  ).join('')

const cleanName = (name: string) => {
  const trimmed = name.trim().slice(0, MAX_NAME_LENGTH)
  if (!trimmed) throw new ConvexError('Name is required')
  return trimmed
}

const getPlayer = (ctx: QueryCtx, gameId: Id<'games'>, playerId: string) =>
  ctx.db
    .query('players')
    .withIndex('by_game_player', (q) =>
      q.eq('gameId', gameId).eq('playerId', playerId),
    )
    .unique()

export const create = mutation({
  args: {
    city: v.string(),
    mode: gameMode,
    playerId: v.string(),
    name: v.string(),
  },
  handler: async (ctx, { city, mode, playerId, name }) => {
    let code = randomCode()
    while (
      await ctx.db
        .query('games')
        .withIndex('by_code', (q) => q.eq('code', code))
        .first()
    ) {
      code = randomCode()
    }
    const gameId = await ctx.db.insert('games', {
      city,
      mode,
      code,
      createdBy: playerId,
    })
    await ctx.db.insert('players', { gameId, playerId, name: cleanName(name) })
    return code
  },
})

export const join = mutation({
  args: { gameId: v.id('games'), playerId: v.string(), name: v.string() },
  handler: async (ctx, { gameId, playerId, name }) => {
    const existing = await getPlayer(ctx, gameId, playerId)
    if (existing) {
      await ctx.db.patch(existing._id, { name: cleanName(name) })
    } else {
      await ctx.db.insert('players', {
        gameId,
        playerId,
        name: cleanName(name),
      })
    }
  },
})

/**
 * Everything a client needs to render a multiplayer game. Returns `null` if
 * the code doesn't match a game.
 */
export const get = query({
  args: { code: v.string() },
  handler: async (ctx, { code }) => {
    const game = await ctx.db
      .query('games')
      .withIndex('by_code', (q) => q.eq('code', code.toUpperCase()))
      .unique()
    if (!game) return null

    const players = await ctx.db
      .query('players')
      .withIndex('by_game_player', (q) => q.eq('gameId', game._id))
      .collect()
    // Newest first, matching the order of the solo found list
    const finds = await ctx.db
      .query('finds')
      .withIndex('by_game_station', (q) => q.eq('gameId', game._id))
      .collect()
    finds.sort((a, b) => b._creationTime - a._creationTime)

    return {
      game: {
        _id: game._id,
        city: game.city,
        mode: game.mode,
        code: game.code,
        createdBy: game.createdBy,
      },
      players: players.map((p: Doc<'players'>) => ({
        playerId: p.playerId,
        name: p.name,
      })),
      finds: finds.map((f) => ({
        playerId: f.playerId,
        stationId: f.stationId,
      })),
    }
  },
})

/**
 * Records stations the client matched for a guess. In co-op mode a station
 * counts once for the whole game; in race mode each player has their own set.
 */
export const recordFinds = mutation({
  args: {
    gameId: v.id('games'),
    playerId: v.string(),
    stationIds: v.array(v.number()),
  },
  handler: async (ctx, { gameId, playerId, stationIds }) => {
    const game = await ctx.db.get(gameId)
    if (!game) throw new ConvexError('Game not found')
    if (!(await getPlayer(ctx, gameId, playerId))) {
      throw new ConvexError('Join the game before guessing')
    }

    const newIds: number[] = []
    let alreadyFound = false
    for (const stationId of new Set(
      stationIds.slice(0, MAX_STATIONS_PER_GUESS),
    )) {
      const existing =
        game.mode === 'coop'
          ? await ctx.db
              .query('finds')
              .withIndex('by_game_station', (q) =>
                q.eq('gameId', gameId).eq('stationId', stationId),
              )
              .first()
          : await ctx.db
              .query('finds')
              .withIndex('by_game_player_station', (q) =>
                q
                  .eq('gameId', gameId)
                  .eq('playerId', playerId)
                  .eq('stationId', stationId),
              )
              .first()
      if (existing) {
        alreadyFound = true
      } else {
        await ctx.db.insert('finds', { gameId, playerId, stationId })
        newIds.push(stationId)
      }
    }
    return { newIds, alreadyFound }
  },
})
