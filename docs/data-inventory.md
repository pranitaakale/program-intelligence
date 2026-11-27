# Data inventory

The app bundles the source files under `data/imports/` and media under `public/evidence/` so it can run within the `mantracode` folder.

- `data/imports/`: July, August, and September 2025 monthly school response CSVs.
- `data/imports/grants/01_Grant_Profile_and_Finance.csv`: grant profile, budget lines, and monthly/cumulative utilization.
- `data/imports/grants/02_Grant_Performance_and_Report_Material.csv`: sampled schools, PBL completion, evidence submission, attendance, report status, milestones, and source draft text. The report-ready section is generated from the structured facts rather than reusing the draft text.
- `data/imports/grants/03_Evidence_and_Media_Index.csv`: source-indexed media records and relative paths.
- `public/evidence/`: synthetic student activity images, recognition illustrations, and news clipping images referenced by the index.

The grant finance view sums approved, monthly utilized, and cumulative utilized units across a grant's budget lines for the selected month. The evidence view matches grant ID and reporting month from the index and only displays corresponding local bundled assets. Grant report language distinguishes computed/source facts and identifies the records as synthetic.

The grant report export contains both the deterministic narrative and a traceability ledger. The ledger names the source CSV, selected grant/month, outcome values, summed finance totals and line items, milestone field, source risk label versus computed risk, and each selected evidence record ID, type, title, district, filename, and app asset path.
