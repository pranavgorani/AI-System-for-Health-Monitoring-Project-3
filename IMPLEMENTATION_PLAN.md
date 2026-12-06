# VITRION AI 3.0 — Full-Stack Transformation Implementation Plan

## 1. Audit Summary (Baseline: `AEGIS-TWIN` on `main` @ `c932943`)

### Repository & Build Baseline
- **Framework**: Next.js `15.1.7`, React `19.0.0`, TypeScript `5.7.3`, Tailwind CSS `3.4.17`, Recharts `2.15.1`, Lucide React `0.475.0`.
- **TypeScript (`npx tsc --noEmit`)**: Passed with 0 errors on baseline.
- **Lint (`npm run lint`)**: Blocked interactively because no ESLint config (`eslint.config.mjs` / `.eslintrc.json`) or `eslint` package was present.
- **Build (`npm run build`)**: Failed/stalled in OneDrive due to 9,579 unhydrated `Offline` placeholder files in `node_modules`.
- **Live Site Inspection (`https://ai-system-for-health-monitoring-pro.vercel.app/`)**: HTTP 200 OK verified; Chrome DevTools MCP timed out locally due to Chrome remote debugging not being enabled.

### Identified Defects, Hardcoded Claims & Gaps
1. **Branding & Positioning**: User-facing strings still reference `AEGIS-TWIN`, `DRDO / iDEX`, `HackathonTourModal`, and `aegis-twin.local`. Must transition cleanly to **VITRION AI** (`VITRION 3.0` — *"Beyond Monitoring. Into Intelligence."*) as an independent personal research demonstrator using synthetic telemetry and civilian test-bench demonstrations.
2. **Misleading / Inconsistent Metrics**:
   - `app/validation/page.tsx` hardcodes `98.4%` accuracy, `97.0%` macro F1, `0.42%` FAR on `12,000` frames and a 6x6 matrix summing to `8,360` (labeled `7,200`), contradicting `ml/evaluation_metrics.json` (`54.84%` accuracy, `61.0%` F1, `7.25%` FAR on `3,800` samples).
   - `app/health/page.tsx` (9 weights), `app/architecture/page.tsx` (7 weights: `25/20/20/15/10/5/5`), and `lib/engine/healthCalculator.ts` (`22/18/18/16/12/8/6`) disagree.
3. **Hydration & State Bugs**:
   - `new Date()` / `Date.now()` called during render/initial state in `lib/store.ts`, `app/reports/page.tsx`, `app/alerts/page.tsx`, `components/mission/MissionReplayPlayer.tsx`.
   - `MissionReplayPlayer.tsx` invokes `setIsPlaying(false)` inside `setCurrentIndex` updater.
   - `app/can-bus/page.tsx` injects frames into dead local state while rendering `state.canMessages`; pause button is cosmetic.
   - `app/data-management/page.tsx` uses naive CSV `.split(',')`, mismatched column names, and never feeds uploaded data into the replay/telemetry pipeline.
   - `app/performance/page.tsx` plots hardcoded curves and ignores `state.telemetryHistory`.
   - `app/historical-trends/page.tsx` has static missions and unused filter state.
   - `app/admin/page.tsx` breaks on `0` values (`parseFloat(val) || default`) and doesn't resync local inputs on external reset.
   - `components/faults/FaultInjectionLab.tsx` `rampDuration` slider and `components/mission/MissionSimulatorControl.tsx` `rapidThrottleCycles` checkbox are cosmetic.
   - `app/diagnostics/page.tsx` uses `|| 98` for sensor confidence (masking `0%`).
   - `app/reports/page.tsx` hardcodes `IN LIMITS` and `NOMINAL` compliance cells.
4. **Missing Requested Capabilities**:
   - Futuristic light theme (`#F4F7F6` / `#FFFFFF` / `#142F36` / `#0D9488` / `#7865DB` / `#DDF5EC` / Space Grotesk + Inter + JetBrains Mono).
   - Real Three.js / React Three Fiber / Drei 3D procedural 4-cylinder engine in landing hero and Digital Twin with WebGL/SVG fallback.
   - `VITRION Neural` AI intelligence assistant (`/neural` + global drawer) with server-side provider adapter and grounded local fallback.
   - Command Palette (`Ctrl+K`), PWA manifest, custom vector logo, interactive XAI flow, maintenance record workspace, multi-format report export (PDF/CSV/JSON/HTML), and automated test suite.

---

## 2. Architecture & Phased Implementation Plan

### Phase 1: Branch, Dependencies & Tooling Repair
- Branch: `feature/vitrion-ai-3` from `main`.
- Install React 19-compatible packages: `three`, `@types/three`, `@react-three/fiber@^9`, `@react-three/drei@^10`, `motion`, `zod`, plus `eslint`, `eslint-config-next`, `vitest`.
- Configure `eslint.config.mjs` for Next 15 flat/compat linting and add `vitest.config.ts` + unit/integration tests.
- Configure `next.config.ts` security headers (CSP-friendly, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

### Phase 2: Design System, Branding & Navigation Shell
- Update `app/layout.tsx` with `Space Grotesk`, `Inter`, `JetBrains Mono` (`next/font/google`), metadata, Open Graph, and `app/icon.svg` + `app/manifest.ts`.
- Rewrite `app/globals.css` & `tailwind.config.ts` with VITRION AI light-theme tokens (`#F4F7F6` canvas, `#FFFFFF` ceramic surface, `#142F36` primary text, `#536B73` secondary text, `#0D9488` primary teal, `#7865DB` AI violet, `#DDF5EC` mint, `#E9A23B` warning, `#DC525D` critical, `#DCE5E3` border), reduced-motion rules, and print styles.
- Create original geometric SVG `VitrionLogo` component.
- Rebuild `AppShell`, `Header`, `Sidebar`, mobile drawer, breadcrumbs, notification drawer, `Ctrl+K` Command Palette, Guided Tour modal, and contextual `VITRION Neural` drawer.

### Phase 3: Core Engine, Store & Backend API Hardening
- Upgrade `lib/store.ts`:
  - Deterministic SSR-safe `INITIAL_STATE` (no SSR `new Date()` mismatch).
  - Bounded 180-frame circular telemetry buffer, configurable simulation rate (`1 Hz`–`10 Hz`), deterministic seeded PRNG mode for repeatable Virtual Lab runs, pause-when-tab-hidden support.
  - Wired `rampDurationSec` (gradual fault progression), `rapidThrottleCycles` (transient mission simulator), CAN bus pause & frame injection, uploaded dataset replay sessions, saved research sessions, maintenance tasks/records, experiment notes, chart comparisons, and bookmarks (`localStorage`-persisted cleanly).
- Upgrade `/api/*` routes with `zod` input validation, consistent error handling, and add:
  - `POST /api/ai/chat`: Server-side AI adapter (OpenAI / Gemini / Anthropic / custom OpenAI-compatible env vars) with automatic grounded local explanation fallback when no key is set.
  - `GET /api/validation`: Reads actual `ml/evaluation_metrics.json` & `ml/model_artifact.json` from disk.
  - `GET /api/datasets`: Lists and previews real CSV datasets in `public/data/`.

### Phase 4: 3D Digital Twin & Cinematic Landing Page
- Build `components/digital-twin/Engine3DCanvas.tsx` (dynamically imported, WebGL error boundary + lightweight SVG/CSS fallback):
  - Procedural 4-cylinder horizontally opposed aero-piston engine (crankcase, 4 finned cylinders, oscillating pistons/crankshaft, exhaust headers, turbocharger, propeller hub, alternator, sensor nodes, technical orbital rings).
  - OrbitControls, camera presets (Isometric, Front, Side, Reset), Exploded View, Transparent Shell, Thermal Heatmap overlay, Health Status overlay, Sensor Node markers, Animated Data Connections, Component Labels, Selection Inspector Drawer, Fullscreen mode.
- Build `app/page.tsx` cinematic 10-section landing page with interactive 3D hero, cursor-responsive camera, scroll transitions, Motion animations, and zero unverified claims.

### Phase 5: Intelligence Modules & Full Route Redesign
- Upgrade all 22+ routes cleanly in the VITRION light theme:
  - `/dashboard`: Modular command-centre bento grid with customizable/restorable widgets and synchronized 3D preview.
  - `/neural`: Full-page VITRION Neural assistant with EN/HI toggle, streaming output, voice input/TTS (optional Web Speech API), copy/clear, suggested prompts, and grounded telemetry context.
  - `/telemetry`: Pulse Intelligence 26-channel optimized live & historical charts, zoom, channel comparison, search/filter, pause/resume, CSV export.
  - `/diagnostics`: Explainable AI Studio with interactive 5-stage pipeline inspector, residuals, evidence, alternative hypotheses, and limitations.
  - `/health`: Component Health Explorer unified with `DOCUMENTED_HEALTH_WEIGHTS` (`22/18/18/16/12/8/6%`), trends, and deep links to 3D Digital Twin.
  - `/rul`: Predictive Analytics Studio with forecast curve, 80% uncertainty bands, data sufficiency guard (`Insufficient Data`), and JSON/CSV export.
  - `/fault-lab`: Virtual Research Lab with seeded repeatable runs, ramp duration control, side-by-side baseline comparison, notes, and session save/export.
  - `/mission-replay` & `/historical-trends`: Time Machine replay isolated from live simulation, event markers, speed controls, before/after diff, and range export.
  - `/maintenance`: Digital Maintenance Workspace distinguishing manual records from automated advisories, task status, attachments metadata, and export.
  - `/reports`: AI Research Report Generator with chart selection, user notes, dynamic compliance checks, and PDF/CSV/JSON/HTML export.
  - `/validation`, `/architecture`, `/fault-analysis`, `/mission-simulator`, `/can-bus`, `/alerts`, `/performance`, `/data-management`, `/admin`, `/login`.

### Phase 6: Verification, Documentation, GitHub & Vercel
- Run `npx tsc --noEmit`, `npm run lint`, `vitest run`, `npm run build`, and headless browser verification across routes and viewports.
- Update `README.md`, `CHANGELOG.md`, `TEST_REPORT.md`, `ARCHITECTURE.md`, `RESEARCH_LIMITATIONS.md`, `.env.example`.
- Commit cleanly on `feature/vitrion-ai-3`, push to `origin`, open PR targeting `main`, and verify Vercel preview/production deployment.
