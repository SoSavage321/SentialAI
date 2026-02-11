SentinelAI — Presentation Script (2–3 minute demo)
===================================================

Slide 1 — Title (10s)
- "Hello, I'm <Name>. This is SentinelAI — a predictive risk intelligence layer for autonomous systems."
- Show the app title and quick tagline: "Predictive Risk Intelligence for Autonomous Systems."

Slide 2 — Problem (20s)
- "AI can be overconfident. When models act on uncertain inputs, the cost can be catastrophic."
- Give one quick example: self-driving car in fog.

Slide 3 — What SentinelAI Does (30s)
- "SentinelAI computes a composite risk score from four inputs: model confidence, environmental conditions, sensor health, and historical patterns."
- Show the small architecture diagram and highlight the weights.

Slide 4 — Live Demo (50–60s)
- Open the app at http://localhost:5175/ and load the `optimal` preset. Note the decision: `PROCEED`.
- Switch to `challenging` and explain how environmental risk and confidence uncertainty increase.
- Switch to `critical` and show the system move to `BLOCK`, explain 'intervention required'.
- Manipulate one slider (model confidence) and demonstrate realtime update.

Slide 5 — Why Judges Should Care (20s)
- Explainability: every decision returns a breakdown — so you can justify why the AI stopped.
- Safety-first: thresholds favor conservative decisions in ambiguous cases.
- Reproducibility: entirely browser-based demo — plug and play for judges.

Slide 6 — Enhancements & Roadmap (20s)
- Short bullets: unit tests, tooltips for explainability, ML-based risk predictor, backend telemetry.

Closing (10s)
- "Thank you. I can run through additional scenarios or answer questions if you want a deeper dive."

Notes for demo host
- Keep actions deliberate and slow so judges can read the UI.
- Highlight the `breakdown` panel to emphasize explainability.
- If asked about metrics, explain conservative trade-offs and possible evaluation strategies (precision/recall on blocking decisions, human-in-the-loop latency).