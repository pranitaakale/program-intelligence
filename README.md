# Mantra4Change PBL Assistant

TypeScript and Next.js application for the assignment's core program review and grant reporting workflows. It includes review filters, a monthly dashboard, district/block performance, deterministic risk and gap classification, and report-ready grant summaries grounded in the bundled synthetic source records.

## Requirements

- Node.js 20.9 or later
- npm

## Start locally

From this folder, run:

```bash
npm install
npm run dev
```

Keep the terminal open while using the app. Open <http://localhost:3000>. Start only one dev server for this folder. Use `Ctrl+C` in that terminal to stop it. Other scripts: `npm run build`, `npm run start`, `npm run lint`, and `npm run typecheck`.

## Structure

```text
src/
  app/                         Next.js App Router entry point
  components/                  Review, geography, and grant reporting UI
  server/
    data/                       PBL CSV parsing and normalization
    program-intelligence/       Dashboard metrics, geography aggregates, risk rules
    grant-reporting/             Finance, outcomes, evidence, report assembly
data/imports/                   Bundled synthetic PBL and grant CSVs
public/evidence/                 Synthetic media referenced by the evidence index
docs/                            Architecture and data notes
```

The dashboard defaults to the latest available reporting month. Its month, district, block, grade, and subject controls recalculate metrics. Geography views use the same program filters. Monthly summaries, geography summaries, and grant report sections can be copied or exported as plain text. Grant reporting lets a user select a grant and month, then assembles finance, outcome, milestone, risk, and evidence facts into a deterministic report-ready section.

All supplied records and media are synthetic and for assessment use only.

