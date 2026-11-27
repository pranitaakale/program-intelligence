"use client";

import { useMemo, useState } from "react";
import { calculateMetrics, filterSchoolResponses, uniqueValues } from "@/server/program-intelligence/metrics";
import type { DashboardFilters, SchoolResponse } from "@/server/data/types";
import type { GrantReportingData } from "@/server/grant-reporting/types";
import GeographyPerformanceView from "@/components/geography-performance";
import GrantReportingView from "@/components/grant-reporting";
import ReportExportActions from "@/components/report-export-actions";

type Props = { rows: SchoolResponse[]; grantData: GrantReportingData };

const emptyFilters: DashboardFilters = { month: "", district: "", block: "", grade: "", subject: "" };
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00`).toLocaleDateString("en", { month: "long", year: "numeric" });
const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
const number = (value: number) => new Intl.NumberFormat("en-IN").format(value);

function movement(current: number, previous: number, percentagePoint = false) {
  const difference = current - previous;
  const formatted = percentagePoint
    ? `${Math.abs(difference * 100).toFixed(1)} pp`
    : `${Math.abs(previous ? (difference / previous) * 100 : difference ? 100 : 0).toFixed(1)}%`;
  if (Math.abs(difference) < 0.0001) return { label: "No change", tone: "neutral" };
  return {
    label: `${difference > 0 ? "↑" : "↓"} ${formatted}`,
    tone: difference > 0 ? "positive" : "negative",
  };
}

function FilterSelect({ label, value, options, onChange, allowAll = true }: {
  label: string; value: string; options: string[]; onChange: (value: string) => void; allowAll?: boolean;
}) {
  return (
    <label className="filter-field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {allowAll && <option value="">All {label.toLowerCase()}s</option>}
        {options.map((option) => <option key={option} value={option}>{label === "Month" ? monthLabel(option) : option}</option>)}
      </select>
    </label>
  );
}

function MetricCard({ title, value, detail, change, icon }: {
  title: string; value: string; detail: string; change?: ReturnType<typeof movement>; icon: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-heading"><span>{title}</span><span className="metric-icon" aria-hidden="true">{icon}</span></div>
      <strong className="metric-value">{value}</strong>
      <div className="metric-bottom">
        <span className="metric-detail">{detail}</span>
        {change && <span className={`movement ${change.tone}`}>{change.label}<small> vs prior month</small></span>}
      </div>
    </article>
  );
}

export default function ReviewDashboard({ rows, grantData }: Props) {
  const [activeTab, setActiveTab] = useState<"overview" | "geography" | "grants">("overview");
  const months = useMemo(() => uniqueValues(rows, "month"), [rows]);
  const districts = useMemo(() => uniqueValues(rows, "district"), [rows]);
  const [filters, setFilters] = useState<DashboardFilters>(() => ({ ...emptyFilters, month: months.at(-1) ?? "" }));

  const scopedRows = useMemo(() => rows.filter((row) =>
    (!filters.district || row.district === filters.district) &&
    (!filters.block || row.block === filters.block),
  ), [rows, filters.district, filters.block]);
  const blocks = useMemo(() => uniqueValues(scopedRows, "block"), [scopedRows]);
  const currentRows = useMemo(() => filterSchoolResponses(rows, filters), [rows, filters]);
  const currentMetrics = useMemo(() => calculateMetrics(currentRows, filters), [currentRows, filters]);

  const selectedMonthIndex = months.indexOf(filters.month);
  const previousMonth = selectedMonthIndex > 0 ? months[selectedMonthIndex - 1] : "";
  const previousRows = useMemo(() => previousMonth
    ? filterSchoolResponses(rows, { ...filters, month: previousMonth })
    : [], [rows, filters, previousMonth]);
  const previousMetrics = useMemo(() => calculateMetrics(previousRows, filters), [previousRows, filters]);
  const hasPreviousMonth = Boolean(filters.month && previousMonth);
  const formatMovement = (current: number, previous: number, pp = false) => hasPreviousMonth ? movement(current, previous, pp) : undefined;

  const update = (key: keyof DashboardFilters, value: string) => {
    setFilters((previous) => ({ ...previous, [key]: value, ...(key === "district" ? { block: "" } : {}) }));
  };
  const clearFilters = () => setFilters({ ...emptyFilters, month: months.at(-1) ?? "" });

  const monthTitle = filters.month ? monthLabel(filters.month) : "All reporting months";
  const activeCount = [filters.district, filters.block, filters.grade, filters.subject].filter(Boolean).length;
  const reportMonthCount = filters.month ? 1 : months.length;
  const appliedFilters = [
    filters.district && `District: ${filters.district}`,
    filters.block && `Block: ${filters.block}`,
    filters.grade && `Grade: ${filters.grade}`,
    filters.subject && `Subject: ${filters.subject}`,
  ].filter(Boolean);
  const movementSummary = hasPreviousMonth
    ? `Compared with ${monthLabel(previousMonth)}: participation ${movement(currentMetrics.participationRate, previousMetrics.participationRate, true).label}; attendance rate ${movement(currentMetrics.attendanceRate, previousMetrics.attendanceRate, true).label}.`
    : "No earlier reporting month is available for comparison.";
  const programSummary = [
    `Monthly program review — ${monthTitle}`,
    `Filters: ${appliedFilters.length ? appliedFilters.join("; ") : "All districts, blocks, grades, and subjects"}`,
    `Total schools: ${currentMetrics.schools.toLocaleString("en-IN")}`,
    `Participating schools: ${currentMetrics.participating.toLocaleString("en-IN")} (${percent(currentMetrics.participationRate)})`,
    `Evidence submission: ${percent(currentMetrics.evidenceRate)} of participating schools`,
    `Enrollment: ${currentMetrics.enrollment.toLocaleString("en-IN")}`,
    `Attendance: ${currentMetrics.attendance.toLocaleString("en-IN")} (${percent(currentMetrics.attendanceRate)} of selected session opportunities)`,
    movementSummary,
    "Source: synthetic assessment records provided with the assignment.",
  ].join("\n");

  return (
    <main className="dashboard-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Mantra4Change home"><span className="brand-mark">m</span><span>mantra<span className="brand-light">4</span>change</span></a>
        <div className="topbar-right"><span className="environment-pill"><i /> Assessment workspace</span><span className="avatar">P</span></div>
      </header>

      <section id="top" className="intro-section">
        <div className="eyebrow"><span className="eyebrow-line" /> PROGRAM INTELLIGENCE</div>
        <div className="intro-row">
          <div><h1>{activeTab === "grants" ? "Grant reporting" : activeTab === "geography" ? "Geography performance" : "Monthly review"}</h1><p>{activeTab === "grants" ? "Assemble a report-ready grant section from finance, outcomes, milestones, and evidence." : activeTab === "geography" ? "Compare district and block results to focus program follow-up." : "Track PBL participation, evidence, and classroom engagement across your program."}</p></div>
          {activeTab !== "grants" && <div className="report-period"><span className="calendar-icon">▦</span><div><small>REPORTING PERIOD</small><strong>{monthTitle}</strong></div></div>}
        </div>
      </section>

      <nav className="workspace-tabs" aria-label="Program intelligence sections">
        <button className={activeTab === "overview" ? "active" : ""} onClick={() => setActiveTab("overview")}><span>◫</span> Monthly review</button>
        <button className={activeTab === "geography" ? "active" : ""} onClick={() => setActiveTab("geography")}><span>⌖</span> District &amp; block</button>
        <button className={activeTab === "grants" ? "active" : ""} onClick={() => setActiveTab("grants")}><span>▤</span> Grant reporting</button>
      </nav>

      {activeTab !== "grants" && <section className="filter-panel" aria-label="Program review filters">
        <div className="filter-panel-heading"><div className="filter-title"><span className="filter-icon">☷</span><div><h2>Review filters</h2><p>Refine your program view</p></div></div><button className="clear-button" onClick={clearFilters}>Reset filters{activeCount > 0 && <span className="filter-count">{activeCount}</span>}</button></div>
        <div className="filter-grid">
          <FilterSelect label="Month" value={filters.month} options={months} onChange={(value) => update("month", value)} allowAll={false} />
          <FilterSelect label="District" value={filters.district} options={districts} onChange={(value) => update("district", value)} />
          <FilterSelect label="Block" value={filters.block} options={blocks} onChange={(value) => update("block", value)} />
          <FilterSelect label="Grade" value={filters.grade} options={["6", "7", "8"]} onChange={(value) => update("grade", value)} />
          <FilterSelect label="Subject" value={filters.subject} options={["Science", "Math"]} onChange={(value) => update("subject", value)} />
        </div>
      </section>}

      {activeTab === "overview" && <><section className="metrics-section" aria-live="polite">
        <div className="section-heading"><div><h2>Program overview</h2><p>{number(currentMetrics.schools)} schools in view <span className="dot-separator">·</span> {reportMonthCount} reporting {reportMonthCount === 1 ? "month" : "months"}</p></div><div className="section-actions"><ReportExportActions text={programSummary} fileName={`program-summary-${filters.month || "all"}`} /><span className="live-tag"><span /> LIVE FILTERS</span></div></div>
        <div className="metric-grid">
          <MetricCard title="Total schools" value={number(currentMetrics.schools)} detail="In selected geography" icon="⌂" />
          <MetricCard title="Participating schools" value={number(currentMetrics.participating)} detail={`${percent(currentMetrics.participationRate)} of schools`} icon="◉" />
          <MetricCard title="Participation rate" value={percent(currentMetrics.participationRate)} detail={`${number(currentMetrics.participating)} of ${number(currentMetrics.schools)} schools`} icon="↗" change={formatMovement(currentMetrics.participationRate, previousMetrics.participationRate, true)} />
          <MetricCard title="Evidence submitted" value={percent(currentMetrics.evidenceRate)} detail="Of participating schools" icon="▤" change={formatMovement(currentMetrics.evidenceRate, previousMetrics.evidenceRate, true)} />
          <MetricCard title="Total enrollment" value={number(currentMetrics.enrollment)} detail="Students in selected classes" icon="♧" change={formatMovement(currentMetrics.enrollment, previousMetrics.enrollment)} />
          <MetricCard title="Attendance" value={number(currentMetrics.attendance)} detail="Student attendances recorded" icon="✓" />
          <MetricCard title="Attendance rate" value={percent(currentMetrics.attendanceRate)} detail="Attendance across selected sessions" icon="◷" change={formatMovement(currentMetrics.attendanceRate, previousMetrics.attendanceRate, true)} />
        </div>
      </section>

      <section className="movement-panel">
        <div className="movement-icon">↗</div><div className="movement-copy"><h3>Month-over-month movement</h3><p>{hasPreviousMonth ? `Comparing ${monthLabel(previousMonth)} with ${filters.month ? monthLabel(filters.month) : "all selected months"}.` : "Choose a month after the first reporting period to see movement."} Changes recalculate with your filters.</p></div>
        <div className="movement-chips">
          <span><b>Participation</b>{hasPreviousMonth ? movement(currentMetrics.participationRate, previousMetrics.participationRate, true).label : "—"}</span>
          <span><b>Attendance rate</b>{hasPreviousMonth ? movement(currentMetrics.attendanceRate, previousMetrics.attendanceRate, true).label : "—"}</span>
        </div>
      </section></>}

      {activeTab === "geography" && <GeographyPerformanceView rows={currentRows} filters={filters} />}
      {activeTab === "grants" && <GrantReportingView data={grantData} />}

      <footer className="dashboard-footer"><span>Mantra4Change <span>·</span> PBL program intelligence</span><span>All source records are synthetic assessment data.</span></footer>
    </main>
  );
}
