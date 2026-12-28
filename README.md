# Abdul Ahad — 3D portfolio

Live: https://abdul-ahad07.github.io/my.portfolio/

Built with the stack from the 3D website guide: Vite + React + TypeScript, Three.js with
React Three Fiber for the 3D laptop, Motion for UI animation, GSAP ScrollTrigger for the scroll story.

## Scroll story

- 0% — hero: name, one line, buttons, laptop turned three-quarters
- 25% — Work: ElectraMan, Mashriq by Ahmad, GenomeLab
- 50% — exploded view: SCREEN (websites), KEYBOARD (Android apps), CHIP (AI tools)
- 75% — Skills: Web Development, App Development, AI Agents, UI/UX Design
- 100% — Contact + footer, with a link to https://abdul-ahad07.github.io/

## Files

- `index.html` + `assets/` — the built site (GitHub Pages serves this)
- `source/` — the Vite project source (`npm install`, `npm run build`)

## Update

- Edit text/links in `source/src/App.tsx`
- Edit the 3D laptop in `source/src/Scene.tsx`
- `cd source && npm install && npm run build` then copy `dist/` to the repo root
