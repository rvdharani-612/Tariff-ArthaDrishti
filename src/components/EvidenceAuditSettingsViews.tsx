import React, { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  CheckCircle2,
  Cpu,
  Database,
  Download,
  FileClock,
  Server,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { DATA_SNAPSHOT_DATE, EVIDENCE_SOURCES } from '../engine/referenceData';
import { AuditLogEntry } from '../engine/types';

/* ============================================================================
   1. EVIDENCE PROVENANCE & DATA SOURCES VIEW
   ============================================================================ */
export const EvidenceSourcesView: React.FC = () => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const categories = [
    'All',
    'Official Tariff Notification',
    'Ministry Publication',
    'Market Data',
    'Historical Dataset',
    'Cached Snapshot',
  ];

  const filtered =
    categoryFilter === 'All'
      ? EVIDENCE_SOURCES
      : EVIDENCE_SOURCES.filter((s) => s.category === categoryFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2.5">
            <BookOpenCheck className="w-6 h-6 text-sky-300" />
            Evidence Provenance & Data Sources
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Every economic figure traces back to its statutory notification, calculation engine, and cached snapshot date. Live automated customs polling is transparently marked where unconfigured.
          </p>
        </div>
        <div className="text-xs font-mono text-sky-200">
          Cached Reference Snapshot · {DATA_SNAPSHOT_DATE}
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              categoryFilter === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-[#0b1335] text-slate-300 hover:text-white border border-indigo-400/20'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filtered.map((src) => (
          <article key={src.id} className="glass-panel rounded-2xl p-5 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-sm font-display font-bold text-white">{src.title}</h2>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {src.category} · {src.authority}
                </div>
              </div>
              <span
                className={`text-[11px] font-medium shrink-0 ${
                  src.freshnessStatus === 'Cached Snapshot (Verified Ref)'
                    ? 'text-emerald-300'
                    : src.freshnessStatus === 'Illustrative Baseline'
                    ? 'text-sky-300'
                    : 'text-amber-300'
                }`}
              >
                {src.freshnessStatus}
              </span>
            </div>

            <div className="text-xs font-mono text-sky-200/90 bg-[#0a1230] px-3 py-2 rounded-lg border border-indigo-400/20">
              {src.referenceCode} · Snapshot: {src.snapshotDate}
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{src.notes}</p>

            <div className="pt-1 text-[11px] text-slate-400">
              Used in: <span className="text-slate-200">{src.usedInModules.join(', ')}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
   2. AUDIT TRAIL & DECISION LEDGER VIEW
   ============================================================================ */
interface AuditTrailViewProps {
  logs: AuditLogEntry[];
  onClearLogs: () => void;
}

export const AuditTrailView: React.FC<AuditTrailViewProps> = ({ logs, onClearLogs }) => {
  const [filterType, setFilterType] = useState<string>('ALL');

  const filtered =
    filterType === 'ALL' ? logs : logs.filter((l) => l.eventType === filterType);

  const exportAuditJson = () => {
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tariff-arthadrishti-audit-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2.5">
            <FileClock className="w-6 h-6 text-emerald-300" />
            Policy Audit Trail & Approval Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Chronological log of scenario inputs, deterministic calculation snapshots, agent syntheses, and authorised human sign-offs. Stored in local browser session (not a cryptographic tamper-proof ledger in this prototype).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={logs.length === 0}
            onClick={exportAuditJson}
            className="px-3.5 py-2 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 disabled:opacity-40 text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Audit JSON
          </button>
          {logs.length > 0 && (
            <button
              type="button"
              onClick={onClearLogs}
              className="px-3 py-2 rounded-xl bg-white/[0.05] hover:bg-rose-500/20 border border-indigo-400/20 text-xs text-slate-300 hover:text-rose-200 transition-colors"
            >
              Clear Session Log
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {[
          { id: 'ALL', label: `All Events (${logs.length})` },
          { id: 'POLICY_APPROVED', label: 'Human Approvals' },
          { id: 'POLICY_REJECTED', label: 'Rejections' },
          { id: 'SCENARIO_APPLIED', label: 'Applied Runs' },
          { id: 'BLACK_SWAN_RUN', label: 'Black Swan Tests' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilterType(f.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filterType === f.id
                ? 'bg-indigo-600 text-white'
                : 'bg-[#0b1335] text-slate-300 hover:text-white border border-indigo-400/20'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-2xl p-10 text-center text-xs text-slate-400">
          No audit events match this filter yet. Apply a tariff policy or complete a Human-in-the-Loop review to populate the audit trail.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <article key={entry.id} className="glass-panel rounded-xl p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-sky-300">{entry.id}</span>
                  <span className="text-slate-500">·</span>
                  <span className="font-semibold text-white">{entry.commodityName}</span>
                  <span className="text-slate-500">·</span>
                  <span className="font-mono text-indigo-300">{entry.proposedChangeLabel}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px]">
                  <span
                    className={`font-semibold ${
                      entry.decisionStatus === 'Approved'
                        ? 'text-emerald-300'
                        : entry.decisionStatus === 'Rejected'
                        ? 'text-rose-300'
                        : 'text-sky-300'
                    }`}
                  >
                    {entry.decisionStatus ?? entry.eventType}
                  </span>
                  <span className="text-slate-500">·</span>
                  <span className="font-mono text-slate-400 tabular-nums">
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-200">{entry.summary}</p>

              {entry.rationale && (
                <div className="p-2.5 rounded-lg bg-[#0a1230] border border-emerald-400/25 text-xs text-emerald-100">
                  <strong>Officer Rationale ({entry.actor}, {entry.actorRole}):</strong> {entry.rationale}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400 tabular-nums pt-1">
                <span>Statutory: {entry.deterministicSnapshot.statutoryDutyPct ?? 'N/A'}%</span>
                <span>Proposed: {entry.deterministicSnapshot.proposedDutyPct ?? 'N/A'}%</span>
                <span>Farmer: {entry.deterministicSnapshot.farmerIncomeDeltaPct >= 0 ? '+' : ''}{entry.deterministicSnapshot.farmerIncomeDeltaPct}%</span>
                <span>Retail: {entry.deterministicSnapshot.consumerPriceDeltaPct >= 0 ? '+' : ''}{entry.deterministicSnapshot.consumerPriceDeltaPct}%</span>
                <span>Fiscal: ₹{Math.round(entry.deterministicSnapshot.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr</span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. SETTINGS & TRUEFOUNDRY / FASTAPI INTEGRATION VIEW
   ============================================================================ */
interface IntegrationStatusResponse {
  gemini: { configured: boolean; model: string; mode: string };
  truefoundryGateway: { configured: boolean; mode: string; contractEndpoint: string };
  mcpGateway: { configured: boolean; mode: string; toolsRegistered: string[] };
  trueForgeWorkflow: { configured: boolean; mode: string };
  pythonFastApiBackend: { configured: boolean; mode: string; targetUrl: string };
}

interface SettingsViewProps {
  analystName: string;
  analystRole: string;
  onUpdateProfile: (name: string, role: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  analystName,
  analystRole,
  onUpdateProfile,
}) => {
  const [nameInput, setNameInput] = useState(analystName);
  const [roleInput, setRoleInput] = useState(analystRole);
  const [savedNotice, setSavedNotice] = useState(false);
  const [status, setStatus] = useState<IntegrationStatusResponse | null>(null);

  useEffect(() => {
    fetch('/api/integrations/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setStatus(data);
      })
      .catch(() => {
        setStatus(null);
      });
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateProfile(nameInput.trim(), roleInput.trim() || 'Senior Policy Analyst');
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2.5">
          <Cpu className="w-6 h-6 text-violet-300" />
          Platform Settings & TrueFoundry Architecture
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          Configure authorising officer details and inspect honest server-side integration adapters for TrueFoundry AI Gateway, MCP Gateway, TrueForge, and the FastAPI/Pandas economic service contract.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Officer Profile */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-4"
        >
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-emerald-300" />
            Authorised Officer Profile (Human-in-the-Loop)
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label htmlFor="analyst-name" className="block text-slate-300 mb-1">
                Officer Name
              </label>
              <input
                id="analyst-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-white focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label htmlFor="analyst-role" className="block text-slate-300 mb-1">
                Department / Designation
              </label>
              <input
                id="analyst-role"
                type="text"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0a1230] border border-indigo-400/30 text-white focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl cta-gradient text-xs font-semibold text-white cursor-pointer"
            >
              Save Officer Profile
            </button>
            {savedNotice && (
              <span className="text-xs text-emerald-300 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
          </div>
        </form>

        {/* TrueFoundry / MCP / FastAPI Integration Status */}
        <section className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3.5">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <Server className="w-4 h-4 text-sky-300" />
            Modular Integration Adapters (Honest Runtime Status)
          </h2>

          <div className="space-y-2.5 text-xs">
            <div className="p-3.5 rounded-xl bg-[#0a1230] border border-indigo-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Server-Side Gemini Reasoning Proxy (/api/agents/synthesize)
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Model: {status?.gemini.model ?? 'gemini-4-hydrogen'} · Keys stay strictly server-side
                </div>
              </div>
              <span
                className={`font-mono text-[11px] shrink-0 ${
                  status?.gemini.configured ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {status?.gemini.mode ?? 'Checking server...'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0a1230] border border-indigo-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-white">TrueFoundry AI Gateway</div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Contract: {status?.truefoundryGateway.contractEndpoint ?? 'OpenAI-compatible LLM Gateway'}
                </div>
              </div>
              <span className="font-mono text-[11px] text-amber-300 shrink-0">
                {status?.truefoundryGateway.mode ?? 'Mock Integration Adapter'}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0a1230] border border-indigo-400/20 space-y-1.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="font-semibold text-white">MCP Gateway & TrueForge Orchestration</div>
                <span className="font-mono text-[11px] text-sky-300 shrink-0">
                  {status?.mcpGateway.mode ?? 'Mock Adapter (Tool Schema Ready)'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Registered deterministic tool schemas:{' '}
                <span className="font-mono text-slate-200">
                  {(status?.mcpGateway.toolsRegistered ?? [
                    'statutory_tariff_lookup',
                    'landed_cost_simulator',
                    'farmer_impact_engine',
                  ]).join(', ')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#0a1230] border border-indigo-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-semibold text-white flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-violet-300" />
                  Python FastAPI + Pandas + NumPy Calculation Engine
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Endpoint contract: POST /api/v1/simulate (mirrors src/engine/economicEngine.ts)
                </div>
              </div>
              <span className="font-mono text-[11px] text-violet-300 shrink-0">
                {status?.pythonFastApiBackend.mode ?? 'Typed Prototype Active'}
              </span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
