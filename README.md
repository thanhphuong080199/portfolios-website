# Phillip Le (Lê Thanh Phương) — Dual-Mode Portfolio & 2D Tech District

Interactive personal portfolio combining a playable **2D Top-Down "Tech District" web game** with an instant **Classic / Fast View** CV mode so recruiters and engineering managers can scan everything in under 10 seconds.

## Architecture Highlights

- **Single Source of Truth:** All bio, certifications, production Tech Radar, ~6-year career timeline, anonymized enterprise case studies, and personal R&D projects live in [`src/data/portfolio.ts`](src/data/portfolio.ts). Both Game Mode and Classic View render from this exact module.
- **Decoupled 2D HTML5 Canvas Engine (`src/engine/`):**
  - `GameLoop.ts` — Fixed-timestep `requestAnimationFrame` controller that pauses immediately on Classic View toggle, modal open, or browser tab switch (`visibilitychange`).
  - `Camera.ts` — Smooth damped follow camera with world clamping and HiDPI screen↔world transforms.
  - `Pathfinder.ts` — Grid-based A* pathfinder with corner-cutting prevention for smooth Click-to-Walk and building inspection.
  - `InputManager.ts` — WASD/Arrow movement, contextual `[E]` / `Enter` interaction, and pointer hover/click hit-testing.
  - `MapRenderer.ts` — Procedural top-down 2D renderer for the 5 Tech District zones (Central Plaza, Agri-Spatial Tower, InsurTech & Cloud Vault, AI & Simulation Lab, Career & Comms Hub).
- **Anti-Bounce UX:**
  - Append `?mode=classic` to bypass 2D engine initialization completely.
  - Responsive `< 768px` mobile layout replaces virtual D-pads with Tap-to-Explore district nodes and a prominent Classic CV toggle.

## Local Development

```bash
pnpm install
pnpm dev
```

## Production Verification

```bash
pnpm typecheck
pnpm lint
pnpm build
```

`next.config.ts` uses `output: "export"`, emitting a static bundle in `out/` compatible with both **GitHub Pages** (`.github/workflows/deploy.yml`) and **Vercel**.

## Plugging in a Finalized PDF CV

Place your updated PDF under `public/cv/phillip-le-cv.pdf` and set `profile.cvPdfPath = "/cv/phillip-le-cv.pdf"` in [`src/data/portfolio.ts`](src/data/portfolio.ts). Until then, **Download PDF** switches cleanly to Classic View and invokes print-optimized PDF export (`window.print()`).
