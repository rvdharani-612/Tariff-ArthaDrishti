import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CloudLightning,
  RotateCcw,
  ShieldAlert,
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
import { runBlackSwanStressTest } from '../engine/economicEngine';
import { BLACK_SWAN_PRESETS } from '../engine/referenceData';
import { BlackSwanShockConfig, PolicyScenarioInput } from '../engine/types';

interface BlackSwanViewProps {
  scenario: PolicyScenarioInput;
  onApplyMitigation: (tariffChangePct: number, note: string) => void;
  onLogStressTest: (shockName: string, retailDelta: number, billDeltaUsdM: number) => void;
}

export const BlackSwanView: React.FC<BlackSwanViewProps> = ({
  scenario,
  onApplyMitigation,
  onLogStressTest,
}) => {
  const [activeShock, setActiveShock] = useState<BlackSwanShockConfig>(BLACK_SWAN_PRESETS[1]);

  const result = useMemo(
    () => runBlackSwanStressTest(scenario, activeShock),
    [scenario, activeShock]
  );

  const selectPreset = (preset: BlackSwanShockConfig) => {
    setActiveShock({ ...preset, userConfigured: false });
    const sim = runBlackSwanStressTest(scenario, preset);
    onLogStressTest(preset.name, sim.deltas.retailPriceInrPerLDelta, sim.deltas.importBillUsdMDelta);
  };

  const updateShockParam = (patch: Partial<BlackSwanShockConfig>) => {
    setActiveShock((prev) => ({ ...prev, ...patch, userConfigured: true }));
  };

  const compareChartData = [
    {
      metric: 'Landed Cost (₹/L)',
      Baseline: result.baseline.landedCost.proposedLandedInrPerLitre,
      Shock: result.stressed.landedCost.proposedLandedInrPerLitre,
    },
    {
      metric: 'Retail Price (₹/L)',
      Baseline: result.baseline.consumer.projectedRetailInrPerLitre,
      Shock: result.stressed.consumer.projectedRetailInrPerLitre,
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2.5">
            <CloudLightning className="w-6 h-6 text-amber-300" />
            Black Swan Stress-Testing Engine
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Test your active tariff policy ({result.baseline.commodity.shortName},{' '}
            {scenario.proposedTariffChangePct >= 0 ? '+' : ''}
            {scenario.proposedTariffChangePct}pp) against tail-risk supply, climate, and currency shocks. Event probabilities are intentionally omitted without actuarial backing.
          </p>
        </div>
        <button
          type="button"
          onClick={() => selectPreset(BLACK_SWAN_PRESETS[0])}
          className="px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-indigo-400/25 text-xs text-slate-200 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Shock
        </button>
      </div>

      {/* 6 Shock Preset Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {BLACK_SWAN_PRESETS.map((preset) => {
          const isSelected = activeShock.presetId === preset.presetId;
          return (
            <button
              key={preset.presetId}
              type="button"
              onClick={() => selectPreset(preset)}
              aria-pressed={isSelected}
              className={`p-4 rounded-xl text-left transition-all ${
                isSelected
                  ? 'glass-panel-highlight'
                  : 'glass-panel hover:border-sky-400/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-display font-bold text-white">
                  {preset.name}
                </span>
                <span className="font-mono text-[10.5px] text-amber-300 shrink-0">
                  CIF +{preset.globalPriceShockPct}%
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1.5 leading-snug line-clamp-2">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Shock Configuration Sliders + Baseline vs Stressed Comparison */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* User-Configured Shock Parameters */}
        <section className="xl:col-span-5 glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-display font-bold text-white">
              Shock Assumptions
            </h2>
            <span className="text-[11px] text-amber-300">
              {activeShock.userConfigured ? 'User-Configured Override' : 'Preset Assumption'}
            </span>
          </div>

          <div className="space-y-3.5 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="shock-cif" className="text-slate-300">Global CIF Price Spike</label>
                <span className="font-mono text-amber-300 tabular-nums">+{activeShock.globalPriceShockPct}%</span>
              </div>
              <input
                id="shock-cif"
                type="range"
                min={0}
                max={60}
                step={1}
                value={activeShock.globalPriceShockPct}
                onChange={(e) => updateShockParam({ globalPriceShockPct: Number(e.target.value) })}
                className="w-full tariff-slider"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="shock-fx" className="text-slate-300">INR Depreciation Shock</label>
                <span className="font-mono text-amber-300 tabular-nums">+{activeShock.fxDepreciationPct}%</span>
              </div>
              <input
                id="shock-fx"
                type="range"
                min={0}
                max={25}
                step={0.5}
                value={activeShock.fxDepreciationPct}
                onChange={(e) => updateShockParam({ fxDepreciationPct: Number(e.target.value) })}
                className="w-full tariff-slider"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="shock-freight" className="text-slate-300">Maritime Freight Surcharge</label>
                <span className="font-mono text-sky-300 tabular-nums">+${activeShock.freightSurchargeUsdPerMt}/MT</span>
              </div>
              <input
                id="shock-freight"
                type="range"
                min={0}
                max={150}
                step={5}
                value={activeShock.freightSurchargeUsdPerMt}
                onChange={(e) => updateShockParam({ freightSurchargeUsdPerMt: Number(e.target.value) })}
                className="w-full tariff-slider"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="shock-crop" className="text-slate-300">Domestic Oilseed Crop Loss</label>
                <span className="font-mono text-rose-300 tabular-nums">-{activeShock.domesticCropDropPct}%</span>
              </div>
              <input
                id="shock-crop"
                type="range"
                min={0}
                max={40}
                step={2}
                value={activeShock.domesticCropDropPct}
                onChange={(e) => updateShockParam({ domesticCropDropPct: Number(e.target.value) })}
                className="w-full tariff-slider"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label htmlFor="shock-supply" className="text-slate-300">Supplier Availability Drop</label>
                <span className="font-mono text-violet-300 tabular-nums">-{activeShock.supplyAvailabilityDropPct}%</span>
              </div>
              <input
                id="shock-supply"
                type="range"
                min={0}
                max={45}
                step={2}
                value={activeShock.supplyAvailabilityDropPct}
                onChange={(e) => updateShockParam({ supplyAvailabilityDropPct: Number(e.target.value) })}
                className="w-full tariff-slider"
              />
            </div>
          </div>
        </section>

        {/* Shock Delta Summary & Most Vulnerable Stakeholder */}
        <section className="xl:col-span-7 glass-panel rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20">
              <div className="text-[11px] text-slate-400">Landed Cost Delta</div>
              <div className="text-lg font-mono font-bold text-amber-300 tabular-nums mt-0.5">
                +₹{result.deltas.landedCostInrPerLDelta.toFixed(2)}/L
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20">
              <div className="text-[11px] text-slate-400">Retail Price Delta</div>
              <div className="text-lg font-mono font-bold text-rose-300 tabular-nums mt-0.5">
                +₹{result.deltas.retailPriceInrPerLDelta.toFixed(2)}/L
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20">
              <div className="text-[11px] text-slate-400">Import Bill Shift</div>
              <div className="text-lg font-mono font-bold text-sky-300 tabular-nums mt-0.5">
                ${result.deltas.importBillUsdMDelta >= 0 ? '+' : ''}
                {result.deltas.importBillUsdMDelta.toFixed(0)}M
              </div>
            </div>
            <div className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20">
              <div className="text-[11px] text-slate-400">Extra CPI Impact</div>
              <div className="text-lg font-mono font-bold text-amber-200 tabular-nums mt-0.5">
                +{result.deltas.cpiBpsDelta.toFixed(1)} bps
              </div>
            </div>
          </div>

          {/* Most Vulnerable Stakeholder Alert */}
          <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-400/35 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
            <div className="text-xs">
              <div className="font-semibold text-rose-200">
                Most Vulnerable Stakeholder ({result.mostVulnerableStakeholder.severity} Severity):{' '}
                <span className="text-white">{result.mostVulnerableStakeholder.group}</span>
              </div>
              <p className="text-slate-200 mt-1 leading-relaxed">
                {result.mostVulnerableStakeholder.explanation}
              </p>
            </div>
          </div>

          {/* Baseline vs Shock Chart */}
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareChartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="metric" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0b1335',
                    border: '1px solid rgba(99,132,255,0.35)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Baseline" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Shock" fill="#f43f5e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Agent Responses & Mitigation Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-300" />
            Five-Agent Crisis Responses
          </h2>
          <div className="space-y-2.5">
            {result.agentResponses.map((ar) => (
              <div
                key={ar.agentId}
                className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20 text-xs"
              >
                <div className="font-semibold text-sky-200">{ar.agentName}</div>
                <p className="text-slate-200 mt-1 leading-relaxed">{ar.response}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-display font-bold text-white">
            Suggested Policy Mitigations
          </h2>
          <div className="space-y-3">
            {result.suggestedPolicyMitigations.map((mit, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-[#0a1230] border border-indigo-400/25 space-y-2"
              >
                <div className="text-xs font-semibold text-white">{mit.title}</div>
                <p className="text-[11px] text-slate-300 leading-relaxed">{mit.rationale}</p>
                <button
                  type="button"
                  onClick={() => onApplyMitigation(mit.tariffChangePct, mit.title)}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600/80 hover:bg-indigo-500 text-[11px] font-medium text-white inline-flex items-center gap-1 transition-colors"
                >
                  Apply to Workspace ({mit.tariffChangePct >= 0 ? '+' : ''}
                  {mit.tariffChangePct}pp) <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
