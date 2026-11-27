"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { buildGrantReport } from "@/server/grant-reporting/report";
import { classifyRisk, riskClassName } from "@/server/program-intelligence/risk";
import type { GrantReportingData } from "@/server/grant-reporting/types";
import ReportExportActions from "@/components/report-export-actions";

const pct = (rate: number) => `${(rate * 100).toFixed(1)}%`;
const num = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00`).toLocaleDateString("en", { month: "long", year: "numeric" });

function RiskPill({ label, rate }: { label: string; rate: number }) {
  const risk = classifyRisk(rate);
  return <div className="indicator-risk"><span>{label}</span><strong>{pct(rate)}</strong><em className={`risk-badge risk-${riskClassName(risk)}`}><i />{risk}</em></div>;
}

export default function GrantReportingView({ data }: { data: GrantReportingData }) {
  const [grantId, setGrantId] = useState(data.grants[0]?.id ?? "");
  const grantMonths = useMemo(() => [...new Set(data.performance.filter((row) => row.grantId === grantId).map((row) => row.reportingMonth))].sort(), [data.performance, grantId]);
  const [monthOverride, setMonthOverride] = useState("");
  const month = grantMonths.includes(monthOverride) ? monthOverride : grantMonths.at(-1) ?? "";
  const selected = data.performance.find((row) => row.grantId === grantId && row.reportingMonth === month);
  const finance = data.finance[`${grantId}|${month}`];
  const evidence = data.evidence.filter((record) => record.grantId === grantId && record.reportingMonth === month);
  const report = selected ? buildGrantReport(selected, finance, evidence) : "No report data is available for this grant and month.";

  const selectGrant = (value: string) => { setGrantId(value); setMonthOverride(""); };

  return (
    <section className="grant-view" aria-live="polite">
      <div className="section-heading grant-heading"><div><h2>Grant reporting assistant</h2><p>Review finance, outcomes, milestones, risk, and source-indexed evidence.</p></div><span className="synthetic-badge">SYNTHETIC ASSESSMENT DATA</span></div>
      <div className="grant-selectors">
        <label className="filter-field"><span>Grant</span><select value={grantId} onChange={(event) => selectGrant(event.target.value)}>{data.grants.map((grant) => <option key={grant.id} value={grant.id}>{grant.label}</option>)}</select></label>
        <label className="filter-field"><span>Reporting month</span><select value={month} onChange={(event) => setMonthOverride(event.target.value)}>{grantMonths.map((item) => <option key={item} value={item}>{monthLabel(item)}</option>)}</select></label>
        {selected && <div className="report-status"><span>REPORT STATUS</span><strong>{selected.reportStatus}</strong></div>}
      </div>

      {selected && <>
        <div className="grant-risk-row"><div className="overall-risk-block"><span className="summary-overline">DETERMINISTIC GRANT RISK</span><span className={`risk-badge risk-${riskClassName(selected.risk)}`}><i />{selected.risk}</span><small>Source status: {selected.sourceRiskStatus || "not provided"}</small></div><div className="indicator-risk-group"><RiskPill label="PBL completion" rate={selected.pblCompletionRate} /><RiskPill label="Evidence submission" rate={selected.evidenceSubmissionRate} /><RiskPill label="Attendance" rate={selected.attendanceRate} /></div></div>

        <div className="grant-content-grid">
          <section className="grant-panel"><div className="panel-heading"><div><h3>Finance utilization</h3><p>Monthly and cumulative grant finance</p></div><span className="finance-icon">₹</span></div>
            {finance ? <><div className="finance-main"><strong>{pct(finance.cumulativeUtilizationRate)}</strong><span>cumulative utilization</span></div><div className="finance-progress"><i style={{ width: `${Math.min(100, finance.cumulativeUtilizationRate * 100)}%` }} /></div><div className="finance-stats"><div><span>Approved budget</span><strong>{num(finance.approvedBudgetUnits)} units</strong></div><div><span>Used this month</span><strong>{num(finance.monthlyUtilizedUnits)} units</strong></div><div><span>Cumulative used</span><strong>{num(finance.cumulativeUtilizedUnits)} units</strong></div></div><div className="finance-line-title">Budget line detail</div><div className="finance-line-wrap"><table className="finance-line-table"><thead><tr><th>Budget line</th><th>Approved</th><th>This month</th><th>Cumulative</th></tr></thead><tbody>{finance.budgetLines.map((line) => <tr key={line.name}><td>{line.name}<small>{line.note}</small></td><td>{num(line.approved)}</td><td>{num(line.monthlyUtilized)}</td><td>{num(line.cumulativeUtilized)}</td></tr>)}</tbody></table></div><div className="finance-notes">{finance.notes.map((note) => <span key={note}>Finance note: {note}</span>)}</div></> : <p className="empty-message">No finance data for this reporting period.</p>}
          </section>
          <section className="grant-panel"><div className="panel-heading"><div><h3>Program outcomes</h3><p>{monthLabel(month)} · {num(selected.sampledSchoolRecords)} sampled records</p></div><span className="outcome-icon">◎</span></div>
            <div className="outcome-grid"><div><span>PBL completed</span><strong>{num(selected.schoolsCompletedPbl)} <small>/ {num(selected.sampledSchoolRecords)}</small></strong><em>{pct(selected.pblCompletionRate)}</em></div><div><span>Evidence submitted</span><strong>{num(selected.schoolsWithEvidence)}</strong><em>{pct(selected.evidenceSubmissionRate)}</em></div><div><span>Total enrollment</span><strong>{num(selected.totalEnrollment)}</strong><em>students</em></div><div><span>Attendance</span><strong>{num(selected.totalAttendance)}</strong><em>{pct(selected.attendanceRate)} rate</em></div></div>
          </section>
        </div>

        <section className="grant-panel milestone-panel"><div className="panel-heading"><div><h3>Milestones &amp; follow-up</h3><p>Milestone status and deterministic gaps for this report period</p></div><span className="milestone-count">{selected.gaps.length} gaps</span></div><div className="milestone-list">{selected.milestoneSummary.split("|").map((milestone) => <div key={milestone} className="milestone-item"><span className="milestone-check">✓</span><span>{milestone.trim()}</span></div>)}</div><div className="grant-gap-list">{selected.gaps.length ? selected.gaps.map((gap) => <span key={gap}>Follow-up · {gap}</span>) : <span className="no-gap">No outcome gaps under the 75% threshold</span>}</div><p className="covered-districts"><strong>Covered districts:</strong> {selected.coveredDistricts}</p></section>

        <section className="grant-panel evidence-panel"><div className="panel-heading"><div><h3>Linked evidence &amp; synthetic media</h3><p>Assets resolved from the evidence index for {monthLabel(month)}.</p></div><span className="evidence-count">{evidence.length} records</span></div>
          {evidence.length ? <div className="evidence-grid">{evidence.map((record) => <article key={record.recordId} className="evidence-card"><div className="evidence-image-wrap"><a href={`/evidence/${encodeURIComponent(record.fileName)}`} target="_blank" rel="noreferrer" aria-label={`Open ${record.fileName}`}><Image src={`/evidence/${encodeURIComponent(record.fileName)}`} alt={record.caption} width={640} height={420} unoptimized /></a><span className="media-type">{record.recordType.replaceAll("_", " ")}</span></div><div className="evidence-card-body"><div className="evidence-meta">{record.district} <span>·</span> {record.recordId}</div><h4>{record.title}</h4><p>{record.caption}</p><small>Asset: {record.fileName} · {record.usageNote}</small></div></article>)}</div> : <div className="empty-message">No media records are indexed for this grant and reporting month. The evidence index contains records for other reporting periods.</div>}
        </section>

        <section className="report-output"><div className="report-output-heading"><div><span className="summary-overline">REPORT-READY SECTION</span><h3>{selected.grantName} · {monthLabel(month)}</h3><p>Deterministic template generated from the selected facts and evidence records.</p></div><ReportExportActions text={report} fileName={`grant-report-${grantId}-${month}`} copyLabel="Copy section" /></div><pre>{report}</pre></section>
      </>}
    </section>
  );
}
