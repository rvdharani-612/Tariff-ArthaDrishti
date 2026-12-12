import React from 'react';
import { ArrowRight, Bookmark, Scale, Trash2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  PolicyAlternativePackage,
  PolicyScenarioInput,
  SavedScenarioRecord,
} from '../engine/types';

interface PolicyExplorerViewProps {
  alternatives: PolicyAlternativePackage[];
  selectedAltCode: string;
  savedScenarios: SavedScenarioRecord[];
  onApplyAlternative: (pkg: PolicyAlternativePackage) => void;
  onLoadSavedScenario: (input: PolicyScenarioInput) => void;
  onDeleteSavedScenario: (id: string) => void;
}

export const PolicyExplorerView: React.FC<PolicyExplorerViewProps> = ({
  alternatives,
  selectedAltCode,
  savedScenarios,
  onApplyAlternative,
  onLoadSavedScenario,
  onDeleteSavedScenario,
}) => {
  const chartData = alternatives.map((a) => ({
    name: `Opt ${a.code}`,
    farmerIncome: a.farmerIncomeDeltaPct,
    consumerPrice: a.consumerPriceDeltaPct,
    tradeBalance: a.tradeBalanceDeltaPct,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-display font-bold text-white">
          Policy Alternative Engine & Scenario Comparison
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          Compare five structured tariff and non-tariff packages side by side. Every option exposes explicit stakeholder trade-offs rather than declaring a single unqualified winner.
        </p>
      </div>

      {/* Comparative Grouped Bar Chart */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <Scale className="w-4 h-4 text-sky-300" />
            Multi-Stakeholder Impact Comparison (% Change vs Baseline)
          </h2>
          <span className="text-[11px] text-slate-400">Modelled Estimates</span>
        </div>
        <div className="h-[250px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v}%`} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0b1335',
                  border: '1px solid rgba(99,132,255,0.35)',
                  borderRadius: '10px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="farmerIncome" name="Farmer Income %" fill="#34d399" radius={[4, 4, 0, 0]} />
              <Bar dataKey="consumerPrice" name="Consumer Price %" fill="#fbbf24" radius={[4, 4, 0, 0]} />
              <Bar dataKey="tradeBalance" name="Trade Balance %" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix */}
      <section className="glass-panel rounded-2xl p-5 space-y-4 overflow-x-auto">
        <h2 className="text-sm font-display font-bold text-white">
          Full Trade-Off Matrix (5 Policy Packages)
        </h2>

        <table className="w-full min-w-[820px] text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-indigo-400/20 text-slate-400">
              <th className="py-2.5 pr-3 font-medium">Policy Package</th>
              <th className="py-2.5 px-2 font-medium text-right">Tariff Δ</th>
              <th className="py-2.5 px-2 font-medium text-right">Farmer Income</th>
              <th className="py-2.5 px-2 font-medium text-right">Consumer Price</th>
              <th className="py-2.5 px-2 font-medium text-right">Import Bill</th>
              <th className="py-2.5 px-2 font-medium text-right">Net Fiscal (₹ Cr)</th>
              <th className="py-2.5 px-2 font-medium text-right">Self-Reliance</th>
              <th className="py-2.5 px-3 font-medium">Primary Risk & Trade-Off</th>
              <th className="py-2.5 pl-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-indigo-400/15">
            {alternatives.map((pkg) => {
              const isCurrent = pkg.code === selectedAltCode;
              return (
                <tr
                  key={pkg.code}
                  className={`transition-colors ${
                    isCurrent ? 'bg-indigo-600/15' : 'hover:bg-white/[0.03]'
                  }`}
                >
                  <td className="py-3.5 pr-3">
                    <div className="font-semibold text-white">
                      {pkg.code}. {pkg.name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5 max-w-[240px]">
                      {pkg.balanceNote}
                    </div>
                  </td>
                  <td className="py-3.5 px-2 text-right font-mono text-sky-300 tabular-nums">
                    {pkg.proposedTariffChangePct >= 0 ? '+' : ''}
                    {pkg.proposedTariffChangePct}pp
                  </td>
                  <td className="py-3.5 px-2 text-right font-mono font-semibold text-emerald-300 tabular-nums">
                    {pkg.farmerIncomeDeltaPct >= 0 ? '+' : ''}
                    {pkg.farmerIncomeDeltaPct.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-2 text-right font-mono font-semibold text-amber-300 tabular-nums">
                    {pkg.consumerPriceDeltaPct >= 0 ? '+' : ''}
                    {pkg.consumerPriceDeltaPct.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-2 text-right font-mono text-sky-200 tabular-nums">
                    {pkg.importBillDeltaPct >= 0 ? '+' : ''}
                    {pkg.importBillDeltaPct.toFixed(1)}%
                  </td>
                  <td
                    className={`py-3.5 px-2 text-right font-mono tabular-nums ${
                      pkg.netFiscalImpactInrCr >= 0 ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {pkg.netFiscalImpactInrCr >= 0 ? '+' : ''}
                    {Math.round(pkg.netFiscalImpactInrCr).toLocaleString('en-IN')}
                  </td>
                  <td className="py-3.5 px-2 text-right font-mono text-violet-300 tabular-nums">
                    {pkg.selfRelianceDeltaPp >= 0 ? '+' : ''}
                    {pkg.selfRelianceDeltaPp.toFixed(1)}pp
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-slate-300 max-w-[230px]">
                    {pkg.mainRisks[0]}
                  </td>
                  <td className="py-3.5 pl-2 text-right">
                    <button
                      type="button"
                      onClick={() => onApplyAlternative(pkg)}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 text-[11px] font-medium text-white inline-flex items-center gap-1 whitespace-nowrap transition-colors"
                    >
                      Simulate <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      {/* Saved User Scenarios */}
      <section className="glass-panel rounded-2xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-violet-300" />
            Saved Policy Scenarios ({savedScenarios.length})
          </h2>
        </div>

        {savedScenarios.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-indigo-400/25 text-center text-xs text-slate-400">
            No custom scenarios saved yet. Configure parameters in Policy Workspace and click &ldquo;Save&rdquo; to benchmark them here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {savedScenarios.map((rec) => (
              <div
                key={rec.id}
                className="p-4 rounded-xl bg-[#0a1230] border border-indigo-400/25 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {rec.input.name}
                    </span>
                    <span className="font-mono text-[10.5px] text-sky-300 shrink-0">
                      {rec.input.proposedTariffChangePct >= 0 ? '+' : ''}
                      {rec.input.proposedTariffChangePct}pp
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {rec.input.originCountry} · {rec.input.simulationPeriod} · Saved{' '}
                    {new Date(rec.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] font-mono tabular-nums">
                    <div>
                      <div className="text-slate-400 text-[10px]">Farmer</div>
                      <div className="text-emerald-300">
                        {rec.summary.farmerIncomeDeltaPct >= 0 ? '+' : ''}
                        {rec.summary.farmerIncomeDeltaPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px]">Retail</div>
                      <div className="text-amber-300">
                        {rec.summary.consumerPriceDeltaPct >= 0 ? '+' : ''}
                        {rec.summary.consumerPriceDeltaPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-[10px]">Import Bill</div>
                      <div className="text-sky-300">
                        {rec.summary.importBillDeltaPct >= 0 ? '+' : ''}
                        {rec.summary.importBillDeltaPct}%
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-indigo-400/15">
                  <button
                    type="button"
                    onClick={() => onLoadSavedScenario(rec.input)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/40 text-xs font-medium text-sky-200 transition-colors"
                  >
                    Load in Workspace
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedScenario(rec.id)}
                    aria-label={`Delete saved scenario ${rec.input.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
