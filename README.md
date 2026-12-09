# Metro Memory

> **About this fork:** this is an adapted version of
> [metro-memory.com](https://metro-memory.com) by Benjamin Tran Dinh
> ([original repo](https://github.com/benjamintd/metro-memory.com)), deployed
> for New York only. Changes from the original:
>
> - **Multiplayer (NYC):** "Play with friends" creates a shareable game, in
>   co-op (one shared map) or race (separate maps plus a leaderboard) mode.
>   Backed by [Convex](https://convex.dev) (`convex/`); players are anonymous
>   with a nickname.
> - **Persistence abstraction:** game state goes through a
>   `PersistenceProvider` (`src/lib/persistenceContext.tsx`), with
>   localStorage (solo) and Convex (multiplayer) implementations.
> - The home page redirects to `/ny`; the donation prompt and anonymous guess
>   stats are removed.
>
> **Running locally:** `npm install`, then `npx convex dev` (creates a Convex
> deployment and writes `NEXT_PUBLIC_CONVEX_URL` to `.env.local`) alongside
> `npm run dev`. You also need `NEXT_PUBLIC_MAPBOX_TOKEN` in `.env.local`.

Did you ever wish your favourite metro map was now blank and you had to type all the stations from memory? Wish no more! This is what Metro Memory is for!

## Stack 

Metro Memory is a web application built using Next.js, TypeScript, and TailwindCSS.

## Project Structure

- **src/**: Contains all the source files.
  - **app/**: Next.js application logic.
  - **components/**: Reusable React components.
  - **hooks/**: Custom React hooks.
  - **images/**: Map image assets.
  - **lib/**: Utility functions and helper libraries.
  - **scripts/**: Build and deployment scripts.
  - **styles/**: Tailwind and custom CSS styles.
  - **types/**: TypeScript type declarations.


Inside `src/app/(game)` you will find the city-specific logic and data. 


## Installation

1. **Clone the repository:**
   ```sh
   git clone <repository_url>
   ```
2. **Install dependencies:**
   ```sh
   npm install
   ```

## Development

```sh
npm run dev
```

## Adding a new city

You can duplicate an existing city to see how the the data is structured. 
Hamburg is a good city to duplicate - for historical reasons, not all cities are structured the same, so this one is a good starting point. 


### Data 

A city needs the following: 
- `data/features.json` -> a GeoJSON FeatureCollection of Points, e.g. 
```
{
  "type": "Feature",
  "geometry": {
    "type": "Point",
    "coordinates": [10.024136, 53.546112]
  },
  "properties": {
    "id": 161,
    "name": "Hammerbrook (City Süd)",
    "alternate_names": ["Hammerbrook"],
    "line": "HamburgSBahnS3",
    "order": 627
  },
  "id": 161
},
```
They reference the line ids. Alternate names are optional but helpful for fuzzy type matching. 

- `data/lines.json` -> a map of lineId to line data. 
- `data/routes.json` -> a GeoJSON FeatureCollection of LineStrings, referencing the lineIds. 

The files are typically generate from a source file, with a `preprocess.ts` script. 
This script is sometimes also responsible for giving ids to stations. 

*Warning: station ids must be stable so that existing players don't lose their locally-saved state. If you want to udpate some city's data, please ensure the existing ones are kept.*

### Configuration

Edit `config.ts` - The constant names should be self-explanatory. 

### Adding to the game

Add your city to `lib/citiesConfig.ts` and the relevant images.

## Production Build

To build the project for production:

```sh
npm run build
```

Then, to start the production server:

```sh
npm run start
```

## License

This project is licensed as per the terms described in [LICENSE.md](LICENSE.md).

## Contributing

Please make all contributions through a Pull Request. You might need a Mapbox token to get started developing. Some of the styles used are marked as public, so you should be able to use those for development. 

