import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Copy, Gauge, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";

const riskCategories = [
  "Stakeholder Count",
  "Brand Clarity",
  "Innovation Requirement",
  "Undefined Inputs",
  "Strategic Ambiguity",
  "Executive Visibility",
  "Timeline Compression",
  "Content Readiness",
  "Likelihood of Rebrand",
  "Client Decisiveness",
];

const sprintMenu = [
  { name: "Additional Revision Sprint", fee: 7500, use: "More refinement cycles after approved scope" },
  { name: "Strategic Realignment Sprint", fee: 15000, use: "New direction, new objectives, or added stakeholders" },
  { name: "Rebrand Integration Sprint", fee: 20000, use: "Brand system changes after original scope" },
  { name: "Executive Workshop Sprint", fee: 5000, use: "Alignment session to accelerate decisions" },
];

function currency(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

function percent(value) {
  return `${Number(value || 0).toFixed(1)}%`;
}

function getRisk(total) {
  if (total <= 15) return { level: "Stable", multiplier: 1, tone: "Low volatility", badge: "bg-emerald-100 text-emerald-800" };
  if (total <= 24) return { level: "Moderate", multiplier: 1.15, tone: "Manageable risk", badge: "bg-blue-100 text-blue-800" };
  if (total <= 34) return { level: "High", multiplier: 1.35, tone: "Scope protection advised", badge: "bg-amber-100 text-amber-900" };
  return { level: "Chaotic", multiplier: 1.75, tone: "High volatility protection required", badge: "bg-red-100 text-red-800" };
}

function getTriggerStatus(used, budgeted) {
  const ratio = budgeted > 0 ? used / budgeted : 0;
  if (ratio >= 1.1) return { label: "Pause / authorize", action: "Additional authorization required before continuing.", Icon: AlertTriangle };
  if (ratio >= 1) return { label: "Client notice", action: "Notify client that approved creative scope has been reached.", Icon: AlertTriangle };
  if (ratio >= 0.85) return { label: "Escalate", action: "PM + Creative Director review. Prepare supplemental scope path.", Icon: Gauge };
  if (ratio >= 0.7) return { label: "Internal warning", action: "Review burn rate, decision latency, and revision count.", Icon: Gauge };
  return { label: "Healthy", action: "Creative scope is tracking within planned range.", Icon: CheckCircle2 };
}

function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

function CardContent({ children, className = "" }) {
  return <div className={`p-5 ${className}`}>{children}</div>;
}

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

const inputClass = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-slate-950 outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-200";

export default function App() {
  const [projectName, setProjectName] = useState("Sample $1M Strategic Exhibit");
  const [productionBudget, setProductionBudget] = useState(1000000);
  const [creativePercent, setCreativePercent] = useState(10);
  const [presalePercent, setPresalePercent] = useState(5);
  const [hourlyRate, setHourlyRate] = useState(150);
  const [actualHours, setActualHours] = useState(420);
  const [scores, setScores] = useState(Object.fromEntries(riskCategories.map((category) => [category, 3])));
  const [phase, setPhase] = useState("Concept Development");
  const [copied, setCopied] = useState(false);

  const totalRiskScore = useMemo(() => Object.values(scores).reduce((sum, value) => sum + Number(value), 0), [scores]);
  const risk = getRisk(totalRiskScore);

  const baseCreativeFee = productionBudget * (creativePercent / 100);
  const recommendedCreativeFee = baseCreativeFee * risk.multiplier;
  const presaleDraw = productionBudget * (presalePercent / 100);
  const plannedHours = hourlyRate > 0 ? recommendedCreativeFee / hourlyRate : 0;
  const actualCostEquivalent = actualHours * hourlyRate;
  const remainingHours = plannedHours - actualHours;
  const utilization = plannedHours > 0 ? (actualHours / plannedHours) * 100 : 0;
  const marginUpside = recommendedCreativeFee - actualCostEquivalent;
  const trigger = getTriggerStatus(actualHours, plannedHours);
  const TriggerIcon = trigger.Icon;

  function updateScore(category, value) {
    setScores((previous) => ({ ...previous, [category]: Number(value) }));
  }

  function resetScores() {
    setScores(Object.fromEntries(riskCategories.map((category) => [category, 3])));
  }

  const summaryText = `Project: ${projectName}
Production Budget: ${currency(productionBudget)}
Creative Baseline: ${percent(creativePercent)} / ${currency(baseCreativeFee)}
Risk Score: ${totalRiskScore} (${risk.level})
Risk Multiplier: ${risk.multiplier.toFixed(2)}x
Recommended Creative Fee: ${currency(recommendedCreativeFee)}
Presale Draw: ${currency(presaleDraw)}
Planned Hours at ${currency(hourlyRate)}/hr: ${Math.round(plannedHours)}
Actual Hours Used: ${actualHours}
Utilization: ${percent(utilization)}
Current Trigger: ${trigger.label}
Recommended Action: ${trigger.action}`;

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 text-slate-950">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-sm font-medium text-white">
              <Sparkles className="h-4 w-4" />
              Creative Profitability Estimator
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Price creative by risk, not guesswork.</h1>
            <p className="mt-3 max-w-3xl text-base text-slate-600 md:text-lg">
              Estimate creative fees, score project volatility, track hours, and trigger scope protection before margin disappears.
            </p>
          </div>

          <button onClick={copySummary} className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-base font-semibold text-white shadow-sm hover:bg-slate-700">
            <Copy className="mr-2 h-4 w-4" />
            {copied ? "Copied" : "Copy Summary"}
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Recommended Creative Fee</p>
                <TrendingUp className="h-5 w-5 text-slate-400" />
              </div>
              <p className="mt-3 text-3xl font-bold">{currency(recommendedCreativeFee)}</p>
              <p className="mt-1 text-sm text-slate-500">Base {currency(baseCreativeFee)} x {risk.multiplier.toFixed(2)} risk</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Risk Level</p>
                <ShieldCheck className="h-5 w-5 text-slate-400" />
              </div>
              <div className={`mt-3 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${risk.badge}`}>{risk.level}</div>
              <p className="mt-2 text-sm text-slate-500">Score {totalRiskScore} / 50 - {risk.tone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-sm font-medium text-slate-500">Planned Hours</p>
              <p className="mt-3 text-3xl font-bold">{Math.round(plannedHours)}</p>
              <p className="mt-1 text-sm text-slate-500">At {currency(hourlyRate)} / hr</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">Trigger Status</p>
                <TriggerIcon className="h-5 w-5 text-slate-400" />
              </div>
              <p className="mt-3 text-2xl font-bold">{trigger.label}</p>
              <p className="mt-1 text-sm text-slate-500">{percent(utilization)} used</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardContent className="space-y-5">
              <h2 className="text-xl font-bold">Project Inputs</h2>
              <Field label="Project Name"><input value={projectName} onChange={(event) => setProjectName(event.target.value)} className={inputClass} /></Field>
              <Field label="Production Budget"><input type="number" value={productionBudget} onChange={(event) => setProductionBudget(Number(event.target.value))} className={inputClass} /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Creative %"><input type="number" value={creativePercent} onChange={(event) => setCreativePercent(Number(event.target.value))} className={inputClass} /></Field>
                <Field label="Presale %"><input type="number" value={presalePercent} onChange={(event) => setPresalePercent(Number(event.target.value))} className={inputClass} /></Field>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Hourly Rate"><input type="number" value={hourlyRate} onChange={(event) => setHourlyRate(Number(event.target.value))} className={inputClass} /></Field>
                <Field label="Actual Hours"><input type="number" value={actualHours} onChange={(event) => setActualHours(Number(event.target.value))} className={inputClass} /></Field>
              </div>
              <Field label="Current Phase">
                <select value={phase} onChange={(event) => setPhase(event.target.value)} className={inputClass}>
                  <option>Strategy</option>
                  <option>Concept Development</option>
                  <option>Design Development</option>
                  <option>Production Support</option>
                  <option>Change Request</option>
                </select>
              </Field>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardContent>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">Creative Risk Scorecard</h2>
                  <p className="text-sm text-slate-500">Score each factor from 1 low risk to 5 high risk.</p>
                </div>
                <button onClick={resetScores} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100">Reset</button>
              </div>

              <div className="mt-5 grid gap-5 md:grid-cols-2">
                {riskCategories.map((category) => (
                  <div key={category} className="rounded-2xl border border-slate-200 bg-white p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-700">{category}</span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-sm font-bold">{scores[category]}</span>
                    </div>
                    <input type="range" min="1" max="5" step="1" value={scores[category]} onChange={(event) => updateScore(category, event.target.value)} className="w-full" />
                    <div className="mt-1 flex justify-between text-xs text-slate-400"><span>1</span><span>5</span></div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardContent>
              <h2 className="text-xl font-bold">Burn + Trigger Logic</h2>
              <div className="mt-5 space-y-4">
                <div>
                  <div className="mb-2 flex justify-between text-sm"><span>Utilization</span><span>{percent(utilization)}</span></div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-slate-900" style={{ width: `${Math.min(utilization, 120)}%` }} />
                  </div>
                </div>
                <div className="rounded-2xl bg-slate-100 p-4">
                  <p className="font-semibold">Recommended Action</p>
                  <p className="mt-1 text-sm text-slate-600">{trigger.action}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl border border-slate-200 p-3"><p className="text-slate-500">Hours Remaining</p><p className="text-lg font-bold">{Math.round(remainingHours)}</p></div>
                  <div className="rounded-xl border border-slate-200 p-3"><p className="text-slate-500">Fee vs Burn</p><p className="text-lg font-bold">{currency(marginUpside)}</p></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-xl font-bold">Commercial Outputs</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-200 pb-2"><span>Production Budget</span><strong>{currency(productionBudget)}</strong></div>
                <div className="flex justify-between border-b border-slate-200 pb-2"><span>Baseline Creative Fee</span><strong>{currency(baseCreativeFee)}</strong></div>
                <div className="flex justify-between border-b border-slate-200 pb-2"><span>Risk Protection</span><strong>{currency(recommendedCreativeFee - baseCreativeFee)}</strong></div>
                <div className="flex justify-between border-b border-slate-200 pb-2"><span>Presale Draw</span><strong>{currency(presaleDraw)}</strong></div>
                <div className="flex justify-between border-b border-slate-200 pb-2"><span>Current Phase</span><strong>{phase}</strong></div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <h2 className="text-xl font-bold">Scope Sprint Menu</h2>
              <div className="mt-5 space-y-3">
                {sprintMenu.map((sprint) => (
                  <div key={sprint.name} className="rounded-2xl border border-slate-200 bg-white p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold">{sprint.name}</p>
                        <p className="mt-1 text-xs text-slate-500">{sprint.use}</p>
                      </div>
                      <p className="font-bold">{currency(sprint.fee)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-slate-900 text-white">
          <CardContent>
            <h2 className="text-xl font-bold">Client-Safe Scope Language</h2>
            <p className="mt-3 text-slate-200">
              The creative fee reflects the approved scope, defined review cycles, and agreed project assumptions. Changes in strategic direction, new stakeholder requirements, rebrand activity, late-breaking content, or additional revision cycles may require supplemental creative authorization before work continues.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
