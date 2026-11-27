# Architecture notes

## Current workflows

1. Read and normalize the three monthly PBL response CSVs.
2. Filter school records by reporting month, district, block, class, and subject.
3. Calculate participation, evidence, enrollment, attendance, and month-over-month metrics deterministically.
4. Aggregate current records by district or district/block; classify each indicator and expose follow-up gaps.
5. Read grant finance, performance, and evidence index CSVs; assemble a report section from the selected grant/month facts.
6. Resolve linked evidence media from the bundled evidence files. The report writer uses a deterministic template and does not call an LLM.

## Risk and gap rules

The same code-based thresholds apply to participation, evidence submission, attendance, PBL completion, and geography indicators:

- On Track: rate >= 75%
- Behind: 60% <= rate < 75%
- At Risk: 35% <= rate < 60%
- Critical: rate < 35%

A geography's overall status is its most severe indicator status. A gap is any measured indicator below 75%. Geography average score is the unweighted mean of participation, evidence, and attendance rates and is used only to rank the best and lowest performing geographies. Grant overall risk is the most severe among completion, evidence, and attendance.

## Metric definitions

- Participation = participating schools / schools in the filtered cohort.
- Evidence submission = evidence-submitting participating schools / participating schools.
- Enrollment sums selected class enrollment for the filtered school records.
- Attendance sums the selected class and subject session attendance values.
- Attendance rate = summed attendance / enrollment opportunities for the selected class and subject sessions.
- Month-over-month movement compares the selected reporting month with the immediately prior available month and holds the other program filters constant. Rate changes are shown in percentage points.
- Grant finance utilization is aggregated by summing budget lines for a grant/month; cumulative utilization rate = cumulative utilized units / approved units.

## Current boundaries

- `src/server/data`: CSV parsing, validation, normalization, and import orchestration.
- `src/server/program-intelligence`: aggregates, comparisons, thresholds, and deterministic gap explanations.
- `src/server/grant-reporting`: grant facts, finance aggregation, evidence links, and deterministic report assembly.
- `src/server/database`: planned persistence boundary. The current demo reads bundled CSV files and has no configured database.
- `src/app/api`: API handlers can be added when workflows need external server access.

All provided records and images are synthetic assessment materials, not operational records.

Grant reporting displays each selected month's finance budget lines, outcome measures, source and computed risk statuses, milestones, and indexed media. The copy/export text includes a deterministic narrative plus a source-facts ledger with the relevant CSV files, metrics, finance line items, milestones, risk rules, evidence record IDs, asset names, and local asset paths. Narrative generation is a template-based mock and remains fully available without an AI provider.
