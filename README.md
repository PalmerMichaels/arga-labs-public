# Sandbox Atlas: Clean-Room Agent Testing Demo

Sandbox Atlas is an original public TypeScript demo inspired by the high-level public idea of testing agents in realistic sandboxes. It is scoped to the Arga Labs assignment for this repository, but it is not affiliated with, endorsed by, or copied from Arga Labs.

The app shows a synthetic control room for evaluating agents and agent-facing software with scenario catalogs, configurable test runs, scorecards, incident replay timelines, traces, and mock integrations.

## Clean-Room Disclaimer

- This repository is an original clean-room reimplementation for demonstration purposes.
- It does not use proprietary source code, private data, logos, trademarks, screenshots, assets, or copied marketing copy.
- All scenario names, records, traces, incidents, scores, integrations, and run results are synthetic/mock data.
- The demo does not connect to production services and must not be used to certify real agents for safety, compliance, or operational readiness.

## Features

- Sandbox scenario catalog with readiness, complexity, domain, objectives, failure modes, signals, and mock datasets.
- Agent test configuration panel with synthetic agent profiles, stress levels, verifier modes, and generated launch briefs.
- Run and evaluation dashboard with pass rate, risk, cost, token, and metric summaries.
- Incident and replay timeline viewer for agent, tool, assertion, and system events.
- Scorecard panels with weighted dimensions and evidence notes.
- Synthetic trace explorer with planner, tool, memory, evaluator, and policy spans.
- Mock integration coverage cards for CRM, ticketing, refund, CI, ERP, SIEM, and related fixtures.

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Validate the synthetic seed data:

```bash
npm run validate:data
```

Run the validation test alias:

```bash
npm test
```

## Project Structure

- `PLAN.md` documents the implementation plan and clean-room notes.
- `src/data/seed-data.json` contains synthetic agents, scenarios, runs, incidents, traces, scorecards, and integrations.
- `src/data/types.ts` defines TypeScript data contracts used by the app.
- `scripts/validate-seed-data.mjs` verifies seed data references, ranges, and scorecard weights.
- `src/App.tsx` renders the full demo workflow.

## Notes

This project intentionally uses a small Vite + React + TypeScript stack with no backend. Mock integrations are represented as deterministic seed data so the public demo is easy to run, inspect, and modify.
