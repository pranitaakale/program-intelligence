"use client";

import { useMemo, useState } from "react";
import { geographyPerformance, type GeographyPerformance } from "@/server/program-intelligence/geographies";
import { riskClassName } from "@/server/program-intelligence/risk";
import type { DashboardFilters, SchoolResponse } from "@/server/data/types";
import ReportExportActions from "@/components/report-export-actions";

const pct = (value: number) => `${(value * 100).toFixed(1)}%`;
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00`).toLocaleDateString("en", { month: "long", year: "numeric" });

function RiskBadge({ risk }: { risk: GeographyPerformance["risk"] }) {
  return <span className={`risk-badge risk-${riskClassName(risk)}`}><i />{risk}</span>;
}

export default function GeographyPerformanceView({ rows, filters }: { rows: SchoolResponse[]; filters: DashboardFilters }) {
  const [level, setLevel] = useState<"District" | "Block">("District");
  const geographies = useMemo(() => geographyPerformance(rows, filters, level), [rows, filters, level]);
  const strongest = [...geographies].sort((a, b) => b.score - a.score)[0];
  const priority = [...geographies].sort((a, b) => a.score - b.score)[0];
  const followUpCount = geographies.filter((geo) => geo.risk !== "On Track").length;
  const summary = [
    `${level} performance — ${monthLabel(filters.month)}`,
    `Geographies needing follow-up: ${followUpCount} of ${geographies.length}`,
    ...geographies.map((geo) => `${geo.name}: ${geo.schools} schools; participation ${pct(geo.participationRate)}; evidence ${pct(geo.evidenceRate)}; attendance ${pct(geo.attendanceRate)}; risk ${geo.risk}; gaps ${geo.gaps.length ? geo.gaps.join(", ") : "none"}.`),
    "Risk uses the most severe indicator; average indicator score is used only to rank geographies.",
    "Source: synthetic assessment records provided with the assignment.",
  ].join("\n");

  return (
    <section className="geography-view" aria-live="polite">
      <div className="section-heading geo-heading">
        <div><h2>District &amp; block performance</h2><p>Find where implementation is strong and where teams need to follow up.</p></div>
        <div className="geo-heading-actions"><ReportExportActions text={summary} fileName={`${level.toLowerCase()}-performance-${filters.month || "all"}`} copyLabel="Copy summary" /><div className="segmented-control" role="tablist" aria-label="Geography level">
          {(["District", "Block"] as const).map((item) => <button key={item} role="tab" aria-selected={level === item} className={level === item ? "selected" : ""} onClick={() => setLevel(item)}>{item}s</button>)}
        </div></div>
      </div>

      <div className="geo-summary-grid">
        <article className="geo-summary-card good"><span className="summary-overline">HIGHEST PERFORMING</span><strong>{strongest?.name ?? "No results"}</strong><span>{strongest ? `${pct(strongest.score)} average indicator score · ${strongest.schools} schools` : "Adjust filters to show a geography"}</span></article>
        <article className="geo-summary-card watch"><span className="summary-overline">PRIORITY FOR FOLLOW-UP</span><strong>{priority?.name ?? "No results"}</strong><span>{priority ? `${priority.risk} · ${priority.gaps.length ? priority.gaps.join(" · ") : "All indicators at or above 75%"}` : "Adjust filters to show a geography"}</span></article>
        <article className="geo-count-card"><span className="summary-overline">GEOGRAPHIES NEEDING FOLLOW-UP</span><strong>{followUpCount}<small> / {geographies.length}</small></strong><span>At least one indicator below 75%</span></article>
      </div>

      <div className="risk-explainer"><span className="risk-spark">✳</span><div><strong>Deterministic risk &amp; gap engine</strong><p>Each indicator is classified using fixed thresholds. Overall geography risk uses its most severe indicator; gaps list every indicator below 75%. Average score is used only to rank geographies.</p></div><div className="thresholds"><span><i className="risk-dot on-track" />On Track ≥75%</span><span><i className="risk-dot behind" />Behind 60–74%</span><span><i className="risk-dot at-risk" />At Risk 35–59%</span><span><i className="risk-dot critical" />Critical &lt;35%</span></div></div>

      <div className="table-wrap">
        <table className="performance-table">
          <thead><tr><th>{level}</th><th>Schools</th><th>Participation</th><th>Evidence</th><th>Attendance</th><th>Risk status</th><th>Follow-up gaps</th></tr></thead>
          <tbody>
            {geographies.map((geo) => <tr key={geo.name}>
              <td><strong>{geo.name}</strong><small>{geo.level}</small></td>
              <td>{geo.schools.toLocaleString("en-IN")}</td>
              <td><span className="table-rate">{pct(geo.participationRate)}</span><span className={`mini-bar ${riskClassName((geo.participationRate >= .75 ? "On Track" : geo.participationRate >= .6 ? "Behind" : geo.participationRate >= .35 ? "At Risk" : "Critical"))}`}><i style={{ width: `${Math.min(100, geo.participationRate * 100)}%` }} /></span></td>
              <td>{pct(geo.evidenceRate)}</td><td>{pct(geo.attendanceRate)}</td>
              <td><RiskBadge risk={geo.risk} /></td>
              <td>{geo.gaps.length ? <div className="gap-list">{geo.gaps.map((gap) => <span key={gap}>{gap}</span>)}</div> : <span className="no-gap">No priority gaps</span>}</td>
            </tr>)}
            {!geographies.length && <tr><td colSpan={7} className="empty-row">No geography records match these filters.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="data-note">Rates use filtered monthly school responses. A geography is On Track only when all measured indicators are at least 75%.</p>
    </section>
  );
}
