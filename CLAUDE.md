# Shan's Graveyard

A walkable pixel-art cemetery of things Shan built and wandered off from. It's for fun first, and a quiet flex second: "I build things all the time. I tell nobody."

- **Content lives in `src/graves.ts`.** Newest first, because walking away from the gate is walking back in time. Each grave has what it was, cause of death, and what it left behind. The last one is what stops it reading as "never finishes anything".
- **Two views:** the walk (`src/Walk.tsx`, only graves with a `plot`) and the grid of every grave at `#plots` (`src/Plots.tsx`).
- **All scenery is drawn in code** in `src/paint.ts`, in art pixels (`--px` in CSS). The only image files are the Moonturds, cut out from the collection on OpenSea. `turd-mine.webp` is the one Shan owns.
- **Some things are off limits.** The list is in `CLAUDE.local.md`, which stays out of git because this repo is public. If that file is missing, ask before adding a grave.
- About 25 graves is the cap; swap rather than add. No database, accounts or CMS.
