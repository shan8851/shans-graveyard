# Shan's Graveyard 🪦

![A small pixel man with a lantern walks past gravestones at night](docs/graveyard.jpg)

**[graveyard.shan8851.com](https://graveyard.shan8851.com)**

I build things all the time. I tell nobody. Here they lie.

This is a walkable pixel cemetery of my abandoned side projects. Every grave tells you what it was, what killed it and what it left behind.

## Common causes of death

- Monday
- Friday
- Issue six
- Domains
- Planning
- Irony

## Notable residents

- **Moonturds** (2022). My first paid gig in web3. They're turds. They came from the moon.
- **MAC Insurance** (2022). Won two prizes at a hackathon, then died.
- **The Habit Trackers** (2026). Four of them, in four weeks. None became a habit.
- **Runproof** (2026). An empty grave. It had a full set of documents and not one line of code.
- **Money Cheat Codes** (2026). Possibly still alive. We've fitted a bell.

The first plot, by the gate, is reserved for this repo.

## Visiting

```bash
pnpm install
pnpm dev
```

Scroll or swipe to walk. If you'd rather not walk past all of it, there's a grid of every grave.

## How it's built

React, TypeScript and Vite. There's no backend, no database and no tracking, so there's very little left to die.

The scenery is drawn in code, one pixel at a time, in [`src/paint.ts`](src/paint.ts). The graves are all in [`src/graves.ts`](src/graves.ts). The only image files on the site are the Moonturds, which come from [the collection on OpenSea](https://opensea.io/collection/moonturdsxyz). One is mine. The rest belong to people with equally good taste.

## Contributing

Please don't. I've got enough unfinished projects.

If you've got a graveyard of your own, though, I'd love to see it.
