# VITRION AI 3.0 — System Architecture

> **Tagline**: Beyond Monitoring. Into Intelligence.
> **Scope**: Independent personal research demonstrator using synthetic telemetry and civilian test-bench simulations. Not certified avionics or an operational safety decision system.

## 1. End-to-End PHM & Digital Twin Data Flow

```
+-----------------------------------------------------------------------------------+
|                        VITRION AI 3.0 ARCHITECTURE                                |
+-----------------------------------------------------------------------------------+
|  1. Synthetic Physics & Seeded Bench Simulator (lib/engine/physicsModel.ts)       |
|     - Deterministic Mulberry32 PRNG + 4-stroke thermodynamic state machine        |
|     - 26 telemetry channels across 1–10 Hz configurable cadence                   |
|     - Gradual fault ramps (rampDurationSec) & rapid throttle transient mode       |
+-----------------------------------------------------------------------------------+
                                        |
                                        v
|  2. Signal Integrity & Validation Layer (lib/engine/sensorValidator.ts)           |
|     - Dropped/missing frame check, 15-tick frozen sensor detector                 |
|     - Physical transducer range & rate-of-change clamps                           |
|     - EGT vs CHT cross-sensor thermal decoupling & thermocouple drift detection   |
+-----------------------------------------------------------------------------------+
                                        |
                                        v
|  3. First-Principles Grey-Box & Hybrid ML (lib/ml/* & lib/engine/healthCalculator)|
|     - Normalized residuals z = (actual - expected) / sigma                        |
|     - Validity envelope (VALID_OPERATING / EXTRAPOLATED / OUT_OF_DOMAIN)          |
|     - N=3 persistence filter + 0.55x sensor-fault damping                         |
|     - 12-class fault classifier with evidence trails & alternative hypotheses     |
|     - Calibrated 7-weight health index (22/18/18/16/12/8/6%)                      |
|     - Uncertainty-aware RUL estimator with 80% prediction intervals                |
+-----------------------------------------------------------------------------------+
                                        |
                                        v
|  4. API & AI Adapter Layer (app/api/* & lib/ai/vitrionNeural.ts)                  |
|     - Zod-validated REST endpoints (/api/faults, /api/validation, /api/datasets)  |
|     - Server-side VITRION Neural adapter (/api/ai/chat) with Local Grounded Mode  |
+-----------------------------------------------------------------------------------+
                                        |
                                        v
|  5. Interactive Presentation Layer (Next.js 15 App Router + Three.js R3F)        |
|     - Ceramic & titanium light theme (#F4F7F6 / #FFFFFF / #142F36 / #0D9488)      |
|     - WebGL 3D procedural 4-cylinder engine + lightweight 2D SVG fallback         |
|     - Memoized Pulse Telemetry, XAI Studio, Virtual Lab, Time Machine, Reports    |
+-----------------------------------------------------------------------------------+
```

## 2. Calibrated Subsystem Weights (`lib/engine/healthCalculator.ts`)

| Subsystem | Weight | Primary Telemetry Inputs |
| :--- | :---: | :--- |
| Combustion & Ignition | 22% | `egt_1..4`, `egt_avg`, `efficiency` |
| Thermal Management | 18% | `cht_1..4`, `cht_avg`, `oil_temperature` |
| Lubrication Circuit | 18% | `oil_pressure`, `oil_temperature`, `rpm` |
| Mechanical & Vibration | 16% | `vibration_rms`, `vibration_peak` |
| Fuel Injection System | 12% | `fuel_flow`, EGT spread |
| Electrical & Bus | 8% | `battery_voltage`, `alternator_current` |
| Sensor Integrity | 6% | `overallSensorConfidence` |
| **Total** | **100%** | |

## 3. Security & Privacy Boundaries

- Server-side AI provider secrets (`OPENAI_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY`) are read only inside `app/api/ai/chat/route.ts` and never sent to browser bundles.
- All REST mutations and AI chat requests are validated with `zod`.
- HTTP security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) are enforced in `next.config.ts`.
- Demo role selection on `/login` is explicitly isolated from production authentication.
