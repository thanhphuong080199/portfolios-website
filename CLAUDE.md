# Portfolio Repository Notes

Dual-mode Next.js (App Router) + TypeScript portfolio for Phillip Le (Lê Thanh Phương), featuring a decoupled 2D HTML5 Canvas "Tech District" experience and an instant Classic / Fast View CV mode.

## Source of Truth & Privacy Rules

- **Single data module:** `src/data/portfolio.ts` drives both Game Mode and Classic View.
- **Strict NDA discipline:** Never include employer or client company names or proprietary internal product codenames.
- **Private repo showcases:** Keep `physics-shorts-studio` and `vn-market-copilot` as `visibility: "showcase"` until clean, fresh-history public mirror repositories are published.

## Engine Separation

- Keep all 2D game loop, camera, A* pathfinding, input, and canvas rendering logic under `src/engine/`.
- Keep `src/components/GameCanvas.tsx` a thin React wrapper.
- Pause `requestAnimationFrame` immediately whenever Classic View is active, a modal is open, or `document.hidden` is true.

## Verification Checks

```bash
pnpm typecheck
pnpm lint
pnpm build
```
