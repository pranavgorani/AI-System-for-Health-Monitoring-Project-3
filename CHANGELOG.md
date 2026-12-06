# Changelog

## [3.0.0] — VITRION AI Transformation (`feature/vitrion-ai-3`)

### Added
- **VITRION AI Brand & Design System**: Rebranded platform to **VITRION AI** (`VITRION 3.0`, *"Beyond Monitoring. Into Intelligence."*) with original geometric vector logo (`VitrionLogo`), `app/icon.svg`, PWA `app/manifest.ts`, and ceramic/titanium light theme (`#F4F7F6`, `#FFFFFF`, `#142F36`, `#0D9488`, `#7865DB`, `#DDF5EC`).
- **Typography**: Integrated `Space Grotesk`, `Inter`, and `JetBrains Mono` via `next/font/google`.
- **Interactive 3D Digital Twin**: Added Three.js / React Three Fiber / Drei procedural 4-cylinder opposed engine (`Engine3DCanvas.tsx`) with OrbitControls, Isometric/Front/Side/Reset camera presets, Exploded View slider, Transparent Shell, Thermal & Health overlays, Sensor Nodes, Animated Data Links, Fullscreen mode, and automatic 2D SVG fallback (`EngineSvgFallback.tsx`).
- **Cinematic 3D Landing Page**: Rebuilt `/` with interactive 3D hero, cursor-responsive camera, scroll-controlled transitions, Motion animations, and 10 technical sections.
- **VITRION Neural AI Assistant**: Added `/neural`, contextual global AI drawer, and `/api/ai/chat` server-side adapter (OpenAI/Gemini/Anthropic/Local Grounded Mode) with English/Hindi toggle, Plain/Technical mode, copy, speech synthesis, and voice input.
- **Global Productivity Tools**: Added `Ctrl+K` Command Palette, breadcrumb bar, responsive mobile sidebar drawer, notification popover, customizable dashboard widgets, and reduced-motion accessibility toggle.
- **New Backend Endpoints & Tests**: Added `/api/validation`, `/api/datasets`, Zod validation in `/api/faults`, ESLint 9 flat config (`eslint.config.mjs`), and Vitest suite (`tests/phm-pipeline.test.ts`).

### Fixed
- Eliminated misleading hardcoded validation claims on `/validation`; page now reads actual `ml/evaluation_metrics.json` and `ml/model_artifact.json`.
- Unified subsystem health weights across UI and documentation to match `DOCUMENTED_HEALTH_WEIGHTS` (`22/18/18/16/12/8/6%`).
- Fixed SSR hydration mismatches caused by non-deterministic `new Date()` / `Date.now()` in initial store state, `/reports`, `/alerts`, and `MissionReplayPlayer`.
- Wired previously disconnected controls: Virtual Lab `rampDuration` slider, Mission Simulator `rapidThrottleCycles`, CAN Bus pause & manual frame injection, Data Management CSV import into Time Machine Replay, Performance page live telemetry overlay, and Admin `0`-value input handling.
- Repaired `eslint` setup and security headers in `next.config.ts`.
