import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  Info,
  Sliders,
  Sprout,
  Users,
} from 'lucide-react';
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
import { FullEconomicSimulation, PolicyScenarioInput } from '../engine/types';

interface EconomicInsightsViewProps {
  scenario: PolicyScenarioInput;
  simulation: FullEconomicSimulation;
  onUpdateScenario: (patch: Partial<PolicyScenarioInput>) => void;
}

export const EconomicInsightsView: React.FC<EconomicInsightsViewProps> = ({
  scenario,
  simulation,
  onUpdateScenario,
}) => {
  const [segmentTab, setSegmentTab] = useState<'farmers' | 'households'>('farmers');
  const { statutory, landedCost, farmer, consumer, tradeMacro, commodity } = simulation;

  if (!statutory.available) {
    return (
      <div className="glass-panel rounded-2xl p-8 text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-amber-300 mx-auto" />
        <h2 className="text-lg font-display font-bold text-white">
          Economic Insights & Microsimulation Unavailable
        </h2>
        <p className="text-sm text-slate-300 max-w-lg mx-auto">
          {commodity.commodityName} lacks a verified statutory tariff schedule. Return to Policy Workspace and choose one of the six verified edible oil commodities.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">
            Economic Insights & Microsimulation
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Transparent 6-module deterministic breakdown and segmented farmer/household modelled estimates for{' '}
            <strong className="text-sky-200">{commodity.commodityName}</strong> ({scenario.originCountry}).
          </p>
        </div>
        <div className="text-xs text-slate-300 font-mono tabular-nums">
          Statutory {statutory.effectiveStatutoryPct?.toFixed(2)}% → Proposed{' '}
          <span className="text-sky-300 font-semibold">
            {statutory.proposedEffectivePct?.toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Deterministic Landed Cost & Fiscal Waterfall */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-sky-300" />
              Landed Cost Breakdown
            </h2>
            <span className="text-[10.5px] text-emerald-300 font-medium">
              Deterministic
            </span>
          </div>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">CIF Value (₹/MT)</dt>
              <dd className="font-mono text-white tabular-nums">
                ₹{landedCost.cifInrPerMt.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Baseline Statutory Duty (₹/MT)</dt>
              <dd className="font-mono text-slate-200 tabular-nums">
                ₹{landedCost.baselineDutyInrPerMt.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Proposed Customs Duty (₹/MT)</dt>
              <dd className="font-mono text-sky-300 tabular-nums font-semibold">
                ₹{landedCost.proposedDutyInrPerMt.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Port Clearance & Insurance (₹/MT)</dt>
              <dd className="font-mono text-slate-300 tabular-nums">
                ₹{landedCost.portHandlingInrPerMt.toLocaleString('en-IN')}
              </dd>
            </div>
            <div className="flex justify-between pt-1.5 text-sm font-semibold">
              <dt className="text-white">Proposed Landed Cost (₹/Litre)</dt>
              <dd className="font-mono text-emerald-300 tabular-nums">
                ₹{landedCost.proposedLandedInrPerLitre.toFixed(2)}/L
              </dd>
            </div>
          </dl>
          <p className="text-[10.5px] text-slate-400 leading-relaxed pt-1">
            {landedCost.formulaSummary}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-white">
              Macro, Trade & Fiscal Summary
            </h2>
            <span className="text-[10.5px] text-amber-300 font-medium">
              Modelled Estimate
            </span>
          </div>
          <dl className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Import Volume ({scenario.simulationPeriod})</dt>
              <dd className="font-mono text-white tabular-nums">
                {tradeMacro.baselineVolumeMMT.toFixed(2)} → {tradeMacro.projectedVolumeMMT.toFixed(2)} MMT
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">FX Outflow Savings / Cost</dt>
              <dd className="font-mono text-sky-300 tabular-nums">
                ${tradeMacro.forexSavingsUsdM >= 0 ? '+' : ''}
                {tradeMacro.forexSavingsUsdM.toFixed(1)}M
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Customs Revenue Delta</dt>
              <dd className="font-mono text-emerald-300 tabular-nums">
                ₹{tradeMacro.fiscalCustomsRevenueDeltaInrCr >= 0 ? '+' : ''}
                {Math.round(tradeMacro.fiscalCustomsRevenueDeltaInrCr).toLocaleString('en-IN')} Cr
              </dd>
            </div>
            <div className="flex justify-between py-1 border-b border-indigo-400/15">
              <dt className="text-slate-400">Supplier HHI Concentration</dt>
              <dd className="font-mono text-amber-300 tabular-nums">
                {tradeMacro.supplierHhiScore} ({tradeMacro.concentrationRisk})
              </dd>
            </div>
            <div className="flex justify-between pt-1.5 text-sm font-semibold">
              <dt className="text-white">Domestic Self-Reliance Share</dt>
              <dd className="font-mono text-violet-300 tabular-nums">
                {tradeMacro.selfRelianceRatioBaselinePct.toFixed(1)}% →{' '}
                {tradeMacro.selfRelianceRatioProjectedPct.toFixed(1)}%
              </dd>
            </div>
          </dl>
        </div>

        {/* Policy Accompaniment Sliders (PDS & Domestic Production Support) */}
        <div className="glass-panel rounded-2xl p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
              <Sliders className="w-4 h-4 text-violet-300" />
              Targeted Policy Companions
            </h2>
            <span className="text-[10.5px] text-sky-300">Live Microsim</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Test recycling customs duty receipts into targeted PDS household relief or NMEO-OP domestic farmer support.
          </p>

          <div className="space-y-3 pt-1">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="pds-subsidy-slider" className="text-slate-300">
                  Targeted PDS Relief (₹ Cr)
                </label>
                <span className="font-mono text-amber-300 tabular-nums">
                  ₹{(scenario.targetedPdsSubsidyCr ?? 0).toLocaleString('en-IN')} Cr
                </span>
              </div>
              <input
                id="pds-subsidy-slider"
                type="range"
                min={0}
                max={4000}
                step={200}
                value={scenario.targetedPdsSubsidyCr ?? 0}
                onChange={(e) =>
                  onUpdateScenario({ targetedPdsSubsidyCr: Number(e.target.value) })
                }
                className="w-full tariff-slider"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="domestic-support-slider" className="text-slate-300">
                  Domestic NMEO-OP Support (₹ Cr)
                </label>
                <span className="font-mono text-emerald-300 tabular-nums">
                  ₹{(scenario.domesticProductionSupportCr ?? 0).toLocaleString('en-IN')} Cr
                </span>
              </div>
              <input
                id="domestic-support-slider"
                type="range"
                min={0}
                max={5000}
                step={250}
                value={scenario.domesticProductionSupportCr ?? 0}
                onChange={(e) =>
                  onUpdateScenario({ domesticProductionSupportCr: Number(e.target.value) })
                }
                className="w-full tariff-slider"
              />
            </div>

            <div className="pt-2 border-t border-indigo-400/15 flex items-center justify-between text-xs">
              <span className="text-slate-400">Net Fiscal Balance after Outlays</span>
              <span
                className={`font-mono font-semibold tabular-nums ${
                  tradeMacro.netFiscalImpactInrCr >= 0 ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                ₹{tradeMacro.netFiscalImpactInrCr >= 0 ? '+' : ''}
                {Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* FARMER & HOUSEHOLD MICROSIMULATION */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-display font-bold text-white">
              Farmer & Household Microsimulation
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-sky-300 shrink-0" />
              Segmented modelled estimates based on representative farm sizes and income quintiles — not individual predictions.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0a1230] border border-indigo-400/20" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={segmentTab === 'farmers'}
              onClick={() => setSegmentTab('farmers')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                segmentTab === 'farmers'
                  ? 'bg-emerald-600/80 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sprout className="w-3.5 h-3.5" />
              Farmer Segments (4)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={segmentTab === 'households'}
              onClick={() => setSegmentTab('households')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                segmentTab === 'households'
                  ? 'bg-sky-600/80 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Household Segments (4)
            </button>
          </div>
        </div>

        {segmentTab === 'farmers' ? (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
            <div className="xl:col-span-7 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-indigo-400/20 text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Farm Holding Category</th>
                    <th className="py-2.5 px-2 font-medium text-right">Avg Area</th>
                    <th className="py-2.5 px-2 font-medium text-right">Baseline Net (₹)</th>
                    <th className="py-2.5 px-2 font-medium text-right">Projected Net (₹)</th>
                    <th className="py-2.5 px-2 font-medium text-right">Delta</th>
                    <th className="py-2.5 pl-2 font-medium text-right">MSP Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-400/10">
                  {farmer.segments.map((seg) => (
                    <tr key={seg.segment} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-3 font-medium text-white">{seg.segment}</td>
                      <td className="py-3 px-2 text-right font-mono text-slate-300 tabular-nums">
                        {seg.avgAreaHa.toFixed(2)} ha
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-slate-300 tabular-nums">
                        ₹{seg.baselineNetIncomeInr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-white font-semibold tabular-nums">
                        ₹{seg.projectedNetIncomeInr.toLocaleString('en-IN')}
                      </td>
                      <td
                        className={`py-3 px-2 text-right font-mono font-semibold tabular-nums ${
                          seg.incomeDeltaInr >= 0 ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {seg.incomeDeltaInr >= 0 ? '+' : ''}₹
                        {seg.incomeDeltaInr.toLocaleString('en-IN')} ({seg.incomeDeltaPct >= 0 ? '+' : ''}
                        {seg.incomeDeltaPct}%)
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <span
                          className={`text-[11px] font-medium ${
                            seg.mspGapStatus === 'Above MSP'
                              ? 'text-emerald-300'
                              : seg.mspGapStatus === 'Near MSP'
                              ? 'text-amber-300'
                              : 'text-rose-300'
                          }`}
                        >
                          {seg.mspGapStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="xl:col-span-5 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={farmer.segments} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="segment" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1335',
                      border: '1px solid rgba(99,132,255,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="baselineNetIncomeInr" name="Baseline Net (₹)" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="projectedNetIncomeInr" name="Projected Net (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
            <div className="xl:col-span-7 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-indigo-400/20 text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Household Income Quintile</th>
                    <th className="py-2.5 px-2 font-medium text-right">Monthly Oil</th>
                    <th className="py-2.5 px-2 font-medium text-right">Baseline Spend</th>
                    <th className="py-2.5 px-2 font-medium text-right">Projected Spend</th>
                    <th className="py-2.5 px-2 font-medium text-right">Monthly Delta</th>
                    <th className="py-2.5 pl-2 font-medium text-right">Burden Risk</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-indigo-400/10">
                  {consumer.segments.map((hh) => (
                    <tr key={hh.segment} className="hover:bg-white/[0.03]">
                      <td className="py-3 pr-3 font-medium text-white">{hh.segment}</td>
                      <td className="py-3 px-2 text-right font-mono text-slate-300 tabular-nums">
                        {hh.monthlyConsumptionLitres.toFixed(1)} L
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-slate-300 tabular-nums">
                        ₹{hh.baselineMonthlySpendInr.toFixed(0)}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-white font-semibold tabular-nums">
                        ₹{hh.projectedMonthlySpendInr.toFixed(0)}
                      </td>
                      <td
                        className={`py-3 px-2 text-right font-mono font-semibold tabular-nums ${
                          hh.monthlySpendDeltaInr <= 0 ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      >
                        {hh.monthlySpendDeltaInr >= 0 ? '+' : ''}₹{hh.monthlySpendDeltaInr.toFixed(1)}/mo
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <span
                          className={`text-[11px] font-medium ${
                            hh.affordabilityRisk === 'High'
                              ? 'text-rose-300'
                              : hh.affordabilityRisk === 'Elevated'
                              ? 'text-amber-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {hh.affordabilityRisk}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="xl:col-span-5 h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={consumer.segments} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="segment" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1335',
                      border: '1px solid rgba(99,132,255,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar dataKey="baselineMonthlySpendInr" name="Baseline ₹/mo" fill="#475569" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="projectedMonthlySpendInr" name="Projected ₹/mo" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
