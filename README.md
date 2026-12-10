# Mahjongg — Shiny Edition

A fresh, tactile, modern web reimplementation of **[GNOME Mahjongg](https://apps.gnome.org/de/Mahjongg/)** built with **TypeScript** and **Vite**.

## Highlights

- **10 Classic GNOME Mahjongg Layouts** (144 tiles each): *Taipei*, *Easy*, *The Ziggurat*, *Four Bridges*, *Cloud*, *Tic-Tac-Toe*, *Red Dragon*, *Overpass*, *Pyramid's Walls*, and *Confounding Cross*.
- **Guaranteed-Solvable Deals**: Constructive reverse-peeling generator ensures every initial board and every mid-game shuffle has a valid solution path.
- **Bespoke Vector SVG Tile Artwork & 3D Chamfered Tiles**: Custom illustrations for all 42 traditional Mahjong faces (Circles, Bamboo with 1-Bamboo Peacock crest, Characters, Winds, Dragons, Flowers, and Seasons) with specular sheen, dynamic elevation shadows, match sparkle bursts, and blocked-tile shake cues.
- **4 Live Visual Themes**: *Porcelain & Jade*, *Midnight Obsidian*, *Sakura Blossom*, and *Imperial Gold*.
- **Synthesized Web Audio SFX**: Crisp porcelain clacks, combo chimes, soft blocked knocks, and pentatonic victory fanfare.
- **Full GNOME Feature Parity**: Hint (`+30s` penalty), Shuffle (`+60s` penalty), Undo/Redo, Restart Deal, frosted Pause screen, optional *Highlight Free Tiles* helper, Zod-validated High Scores per layout, and instant **DE / EN** localization.

## Commands

```bash
npm install
npm run dev      # Start local dev server
npm run test     # Run Vitest unit suite
npm run build    # Type-check and build production bundle
```
