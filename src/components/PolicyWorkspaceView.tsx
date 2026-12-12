import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookmarkPlus,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudLightning,
  Cpu,
  FileCheck2,
  FileSearch,
  Info,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  Scale,
  Shield,
  ShieldCheck,
  Ship,
  ShoppingCart,
  SlidersHorizontal,
  Sparkles,
  Sprout,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ORIGIN_COUNTRIES, STATUTORY_TARIFF_SCHEDULES } from '../engine/referenceData';
import {
  AgentAnalysis,
  CommodityId,
  DebateSynthesis,
  FullEconomicSimulation,
  NavSection,
  OriginCountry,
  PolicyAlternativePackage,
  PolicyScenarioInput,
  SimulationPeriod,
} from '../engine/types';
import { CommodityEmblem, IndiaConstellationMap } from './VisualMotifs';

interface PolicyWorkspaceViewProps {
  scenario: PolicyScenarioInput;
  simulation: FullEconomicSimulation;
  agents: AgentAnalysis[];
  debate: DebateSynthesis;
  alternatives: PolicyAlternativePackage[];
  selectedAltCode: string;
  onUpdateScenario: (patch: Partial<PolicyScenarioInput>) => void;
  onChangeCommodity: (commodityId: CommodityId) => void;
  onResetScenario: () => void;
  onSaveScenario: () => void;
  onApplyPolicy: () => void;
  onSelectAlternative: (pkg: PolicyAlternativePackage) => void;
  onInspectAgent: (agent: AgentAnalysis) => void;
  onOpenApprovalModal: () => void;
  onNavigate: (section: NavSection) => void;
}

type ImpactChartTab = 'overview' | 'prices' | 'trade';

const AGENT_ICONS: Record<AgentAnalysis['id'], React.ComponentType<{ className?: string }>> = {
  farmer: Sprout,
  consumer: ShoppingCart,
  trade: Ship,
  economic: TrendingUp,
  'self-reliance': Shield,
};

const AGENT_ICON_COLORS: Record<AgentAnalysis['id'], string> = {
  farmer: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30',
  consumer: 'text-rose-300 bg-rose-500/15 border-rose-400/30',
  trade: 'text-sky-300 bg-sky-500/15 border-sky-400/30',
  economic: 'text-amber-300 bg-amber-500/15 border-amber-400/30',
  'self-reliance': 'text-violet-300 bg-violet-500/15 border-violet-400/30',
};

export const PolicyWorkspaceView: React.FC<PolicyWorkspaceViewProps> = ({
  scenario,
  simulation,
  agents,
  debate,
  alternatives,
  selectedAltCode,
  onUpdateScenario,
  onChangeCommodity,
  onResetScenario,
  onSaveScenario,
  onApplyPolicy,
  onSelectAlternative,
  onInspectAgent,
  onOpenApprovalModal,
  onNavigate,
}) => {
  const [chartTab, setChartTab] = useState<ImpactChartTab>('overview');
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);
  const [inspectedKpi, setInspectedKpi] = useState<string | null>(null);

  const { statutory, landedCost, farmer, consumer, tradeMacro, timeline, commodity } = simulation;
  const topThreeAlts = alternatives.slice(0, 3);
  const activeAlt = alternatives.find((a) => a.code === selectedAltCode) ?? topThreeAlts[1];

  const kpiCards = [
    {
      id: 'farmer-income',
      label: 'Farmer Income',
      value: statutory.available
        ? `${farmer.farmerIncomeDeltaPct >= 0 ? '+' : ''}${farmer.farmerIncomeDeltaPct.toFixed(1)}%`
        : 'N/A',
      positive: farmer.farmerIncomeDeltaPct >= 0,
      colorClass: 'text-emerald-300',
      icon: Sprout,
      iconColor: 'text-emerald-400',
      unit: 'Net margin',
      classification: farmer.classification,
      source: 'Farmer Impact Engine · CACP MSP Ref',
      basis: `Mandi price ₹${farmer.baselineMandiInrPerQuintal} → ₹${farmer.projectedMandiInrPerQuintal}/qtl (Pass-through ${(commodity.farmerPassThrough * 100).toFixed(0)}%)`,
    },
    {
      id: 'consumer-price',
      label: 'Consumer Price',
      value: statutory.available
        ? `${consumer.retailPriceDeltaPct >= 0 ? '+' : ''}${consumer.retailPriceDeltaPct.toFixed(1)}%`
        : 'N/A',
      positive: consumer.retailPriceDeltaPct <= 0,
      colorClass: consumer.retailPriceDeltaPct > 3 ? 'text-rose-300' : 'text-amber-300',
      icon: ShoppingCart,
      iconColor: 'text-sky-400',
      unit: `₹${consumer.projectedRetailInrPerLitre.toFixed(1)}/L`,
      classification: consumer.classification,
      source: 'Consumer Impact Engine · CPI Oils 3.56%',
      basis: `Retail ₹${consumer.baselineRetailInrPerLitre}/L → ₹${consumer.projectedRetailInrPerLitre.toFixed(2)}/L (+${consumer.cpiContributionBps.toFixed(1)} bps CPI)`,
    },
    {
      id: 'import-bill',
      label: 'Import Bill',
      value: statutory.available
        ? `${landedCost.importBillDeltaPct >= 0 ? '+' : ''}${landedCost.importBillDeltaPct.toFixed(1)}%`
        : 'N/A',
      positive: landedCost.importBillDeltaPct <= 0,
      colorClass: 'text-sky-300',
      icon: Ship,
      iconColor: 'text-sky-300',
      unit: `$${(landedCost.proposedImportBillUsdM / 1000).toFixed(2)}B`,
      classification: landedCost.classification,
      source: 'Landed Cost Simulator · Elasticity Model',
      basis: `Baseline $${landedCost.baselineImportBillUsdM}M → Proposed $${landedCost.proposedImportBillUsdM}M (Landed ₹${landedCost.proposedLandedInrPerLitre.toFixed(2)}/L)`,
    },
    {
      id: 'gdp-fiscal',
      label: 'GDP Proxy',
      value: statutory.available
        ? `${tradeMacro.gdpGrowthProxyPct >= 0 ? '+' : ''}${tradeMacro.gdpGrowthProxyPct.toFixed(2)}%`
        : 'N/A',
      positive: tradeMacro.gdpGrowthProxyPct >= 0,
      colorClass: 'text-emerald-300',
      icon: TrendingUp,
      iconColor: 'text-amber-400',
      unit: `₹${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr`,
      classification: tradeMacro.classification,
      source: 'Trade & Fiscal Macro Proxy',
      basis: `Customs receipt delta ₹${Math.round(tradeMacro.fiscalCustomsRevenueDeltaInrCr).toLocaleString('en-IN')} Cr · Illustrative sector-level proxy`,
    },
  ];

  const activeKpiDetail = kpiCards.find((k) => k.id === inspectedKpi) ?? null;

  return (
    <div className="space-y-4">
      {/* HERO BANNER — Matching attached reference layout with glowing India constellation map */}
      <section className="relative rounded-2xl overflow-hidden border border-indigo-400/20 bg-gradient-to-r from-[#0a1130] via-[#0d1742] to-[#121646] px-5 py-3.5 lg:px-6 lg:py-3.5">
        {/* Subtle atmospheric blue/violet glow */}
        <div
          className="pointer-events-none absolute -top-24 right-1/4 w-96 h-64 rounded-full bg-sky-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-4 w-80 h-56 rounded-full bg-violet-600/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-4">
          <div className="lg:col-span-5 space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-display font-extrabold tracking-tight text-white text-balance">
              Tariff-
              <span className="bg-gradient-to-r from-violet-400 via-indigo-300 to-sky-400 bg-clip-text text-transparent">
                ArthaDrishti
              </span>
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-slate-100">
              <span>Analyse</span>
              <span aria-hidden="true" className="text-sky-400">·</span>
              <span>Simulate</span>
              <span aria-hidden="true" className="text-sky-400">·</span>
              <span>Debate</span>
              <span aria-hidden="true" className="text-sky-400">·</span>
              <span>Decide</span>
            </div>
            <p className="text-xs sm:text-sm text-indigo-200/85 italic">
              Balancing Farmer Welfare, Consumer Affordability and Economic Growth
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
              <span>HS {statutory.hsCode}</span>
              <span aria-hidden="true" className="text-slate-500">/</span>
              <span>Horizon: {scenario.simulationPeriod}</span>
              <span aria-hidden="true" className="text-slate-500">/</span>
              <span className="text-sky-300">Deterministic Engine Active</span>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center">
            <IndiaConstellationMap
              originCountry={scenario.originCountry}
              commodityShortName={commodity.shortName}
              tariffDeltaPp={scenario.proposedTariffChangePct}
            />
          </div>

          <div className="lg:col-span-3 flex flex-col lg:items-end lg:text-right justify-center space-y-2">
            <div className="text-lg sm:text-xl font-display font-bold text-white leading-snug text-balance">
              Data-Driven Policies.
              <br />
              A{' '}
              <span className="bg-gradient-to-r from-violet-300 to-sky-300 bg-clip-text text-transparent italic">
                Prosperous India.
              </span>
            </div>
            <p className="text-[11px] text-slate-300/85 max-w-[230px]">
              Deterministic economic calculations coordinated by five specialised policy agents.
            </p>
          </div>
        </div>
      </section>

      {/* ROW 1: Panel 1 (Tariff Control Centre) | Panel 2 (Live Economic Impact) | AI Policy Agents */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* PANEL 1: TARIFF CONTROL CENTRE */}
        <section
          aria-labelledby="panel-tariff-control"
          className="xl:col-span-4 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-mono font-bold text-white flex items-center justify-center shrink-0">
                  1
                </span>
                <h2 id="panel-tariff-control" className="text-base font-display font-bold text-white">
                  Tariff Control Centre
                </h2>
              </div>
              <span className="text-[11px] font-medium text-sky-300 whitespace-nowrap">
                {scenario.simulationPeriod} Horizon
              </span>
            </div>

            {/* Commodity & Origin Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-7 p-2.5 rounded-xl bg-[#0b1335] border border-indigo-400/25 flex items-center gap-2">
                <CommodityEmblem commodityId={scenario.commodityId} className="w-8 h-8 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <label htmlFor="commodity-select" className="block text-[10.5px] text-slate-400">
                    Commodity
                  </label>
                  <select
                    id="commodity-select"
                    value={scenario.commodityId}
                    onChange={(e) => onChangeCommodity(e.target.value as CommodityId)}
                    className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer"
                  >
                    {Object.values(STATUTORY_TARIFF_SCHEDULES).map((item) => (
                      <option key={item.commodityId} value={item.commodityId} className="bg-[#0b1335] text-white">
                        {item.shortName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="sm:col-span-5 p-2.5 rounded-xl bg-[#0b1335] border border-indigo-400/25 flex flex-col justify-center">
                <label htmlFor="origin-select" className="block text-[10.5px] text-slate-400">
                  Origin Country
                </label>
                <select
                  id="origin-select"
                  value={scenario.originCountry}
                  onChange={(e) =>
                    onUpdateScenario({ originCountry: e.target.value as OriginCountry })
                  }
                  className="w-full bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer mt-0.5"
                >
                  {ORIGIN_COUNTRIES.map((country) => (
                    <option key={country} value={country} className="bg-[#0b1335] text-white">
                      {country}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {scenario.originCountry === 'Other' && (
              <div>
                <label htmlFor="custom-origin-input" className="block text-[11px] text-slate-400 mb-1">
                  Specify Custom Supplier Country
                </label>
                <input
                  id="custom-origin-input"
                  type="text"
                  value={scenario.customCountryName ?? ''}
                  onChange={(e) => onUpdateScenario({ customCountryName: e.target.value })}
                  placeholder="e.g. Thailand, Paraguay, Colombia"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#0b1335] border border-indigo-400/30 text-xs text-white focus:outline-none focus:border-sky-400"
                />
              </div>
            )}

            {/* Verified Statutory Duty vs Proposed Hypothetical Change */}
            {!statutory.available ? (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-amber-950/35 border border-amber-400/40 text-xs text-amber-100 space-y-1"
              >
                <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Data unavailable — configuration required
                </div>
                <p className="text-[11px] text-amber-100/85">
                  Verified CBIC statutory tariff rates are not configured for this commodity line. Select one of the 6 verified edible oil lines to run deterministic simulations.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-12 gap-3 items-end">
                {/* Verified Read-Only Statutory Rate */}
                <div className="col-span-5">
                  <div className="text-[11px] text-slate-300 mb-1">
                    Verified Statutory Duty
                  </div>
                  <div className="px-3 py-2.5 rounded-xl bg-[#080f2b] border border-indigo-400/30">
                    <div className="text-xl font-mono font-bold text-white tabular-nums">
                      {statutory.effectiveStatutoryPct?.toFixed(2)}%
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono tabular-nums mt-0.5">
                      BCD {statutory.bcdPct}% + AIDC {statutory.aidcPct}% + SWS
                    </div>
                  </div>
                </div>

                {/* Hypothetical Proposed Change Slider + Numeric Input */}
                <div className="col-span-7 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <label htmlFor="proposed-tariff-slider" className="text-slate-300">
                      Proposed Change
                    </label>
                    <span className="font-mono text-sky-300 tabular-nums">
                      New: {statutory.proposedEffectivePct?.toFixed(2)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1">
                      <input
                        id="proposed-tariff-slider"
                        type="range"
                        min={-20}
                        max={40}
                        step={1}
                        value={scenario.proposedTariffChangePct}
                        onChange={(e) =>
                          onUpdateScenario({ proposedTariffChangePct: Number(e.target.value) })
                        }
                        className="w-full tariff-slider"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-1">
                        <span>-20%</span>
                        <span>0%</span>
                        <span>+40%</span>
                      </div>
                    </div>
                    <div className="w-20 shrink-0">
                      <label htmlFor="proposed-tariff-input" className="sr-only">
                        Proposed tariff change percentage points
                      </label>
                      <div className="flex items-center px-2 py-1.5 rounded-lg bg-[#0d163c] border border-violet-400/45">
                        <input
                          id="proposed-tariff-input"
                          type="number"
                          min={-20}
                          max={40}
                          step={1}
                          value={scenario.proposedTariffChangePct}
                          onChange={(e) => {
                            const val = Math.max(-20, Math.min(40, Number(e.target.value) || 0));
                            onUpdateScenario({ proposedTariffChangePct: val });
                          }}
                          className="w-full bg-transparent font-mono text-sm font-bold text-white tabular-nums text-right focus:outline-none"
                        />
                        <span className="text-xs font-mono text-sky-300 ml-0.5">%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Collapsible Economic Assumptions Drawer */}
            <div className="rounded-xl bg-[#09112f] border border-indigo-400/20">
              <button
                type="button"
                onClick={() => setAssumptionsOpen((prev) => !prev)}
                aria-expanded={assumptionsOpen}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs text-slate-300 hover:text-white transition-colors"
              >
                <span className="flex items-center gap-1.5 font-medium whitespace-nowrap">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-sky-300 shrink-0" />
                  Market Assumptions
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400 tabular-nums whitespace-nowrap">
                  ${scenario.globalCifUsdPerMt}/MT · ₹{scenario.fxInrPerUsd}
                  {assumptionsOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  )}
                </span>
              </button>

              {assumptionsOpen && (
                <div className="px-3.5 pb-3.5 pt-2 border-t border-indigo-400/15 grid grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <label htmlFor="import-qty-input" className="block text-[11px] text-slate-400 mb-1">
                      Import Qty (MMT/yr)
                    </label>
                    <input
                      id="import-qty-input"
                      type="number"
                      step={0.1}
                      min={0.1}
                      max={20}
                      value={scenario.importQtyMMT}
                      onChange={(e) =>
                        onUpdateScenario({ importQtyMMT: Math.max(0.1, Number(e.target.value) || 0.5) })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d163c] border border-indigo-400/25 font-mono text-white tabular-nums focus:outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="global-cif-input" className="block text-[11px] text-slate-400 mb-1">
                      Global CIF ($/MT)
                    </label>
                    <input
                      id="global-cif-input"
                      type="number"
                      step={10}
                      min={300}
                      max={3000}
                      value={scenario.globalCifUsdPerMt}
                      onChange={(e) =>
                        onUpdateScenario({
                          globalCifUsdPerMt: Math.max(300, Number(e.target.value) || 900),
                        })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d163c] border border-indigo-400/25 font-mono text-white tabular-nums focus:outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="fx-rate-input" className="block text-[11px] text-slate-400 mb-1">
                      USD / INR Rate
                    </label>
                    <input
                      id="fx-rate-input"
                      type="number"
                      step={0.5}
                      min={60}
                      max={120}
                      value={scenario.fxInrPerUsd}
                      onChange={(e) =>
                        onUpdateScenario({ fxInrPerUsd: Math.max(60, Number(e.target.value) || 84.5) })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d163c] border border-indigo-400/25 font-mono text-white tabular-nums focus:outline-none focus:border-sky-400"
                    />
                  </div>
                  <div>
                    <label htmlFor="sim-period-select" className="block text-[11px] text-slate-400 mb-1">
                      Simulation Period
                    </label>
                    <select
                      id="sim-period-select"
                      value={scenario.simulationPeriod}
                      onChange={(e) =>
                        onUpdateScenario({ simulationPeriod: e.target.value as SimulationPeriod })
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#0d163c] border border-indigo-400/25 font-mono text-white focus:outline-none focus:border-sky-400"
                    >
                      <option value="3M">3 Months</option>
                      <option value="6M">6 Months</option>
                      <option value="1Y">1 Year</option>
                      <option value="2Y">2 Years</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Primary Apply CTA + Utility Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              type="button"
              onClick={onApplyPolicy}
              disabled={!statutory.available}
              className="w-full py-2.5 px-4 rounded-xl cta-gradient disabled:opacity-40 text-sm font-display font-semibold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              Apply Policy & Log Run
            </button>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={onResetScenario}
                className="py-1.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-indigo-400/20 text-[11px] font-medium text-slate-200 flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
              <button
                type="button"
                onClick={onSaveScenario}
                disabled={!statutory.available}
                className="py-1.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] disabled:opacity-40 border border-indigo-400/20 text-[11px] font-medium text-slate-200 flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
              >
                <BookmarkPlus className="w-3 h-3" />
                Save
              </button>
              <button
                type="button"
                onClick={() => onNavigate('explorer')}
                className="py-1.5 px-2.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.09] border border-indigo-400/20 text-[11px] font-medium text-sky-200 flex items-center justify-center gap-1 transition-colors whitespace-nowrap"
              >
                <Scale className="w-3 h-3" />
                Compare
              </button>
            </div>
          </div>
        </section>

        {/* PANEL 2: LIVE ECONOMIC IMPACT */}
        <section
          aria-labelledby="panel-economic-impact"
          className="xl:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-sky-500 text-xs font-mono font-bold text-white flex items-center justify-center shrink-0">
                2
              </span>
              <h2 id="panel-economic-impact" className="text-base font-display font-bold text-white">
                Live Economic Impact
              </h2>
            </div>
            <span className="text-[11px] text-slate-300">
              Deterministic · Click KPI for Basis
            </span>
          </div>

          {/* 4 High-Contrast KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {kpiCards.map((kpi) => {
              const Icon = kpi.icon;
              const isSelected = inspectedKpi === kpi.id;
              return (
                <button
                  key={kpi.id}
                  type="button"
                  onClick={() => setInspectedKpi(isSelected ? null : kpi.id)}
                  aria-expanded={isSelected}
                  className={`text-left p-2.5 rounded-xl transition-all border flex flex-col justify-between min-h-[104px] ${
                    isSelected
                      ? 'bg-indigo-900/55 border-sky-400/60'
                      : 'bg-[#0b1335]/90 border-indigo-400/20 hover:border-sky-400/40'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Icon className={`w-4 h-4 ${kpi.iconColor}`} />
                    <Info className="w-3 h-3 text-slate-500" aria-hidden="true" />
                  </div>
                  <div className="text-[11px] text-slate-300 whitespace-nowrap truncate mt-1">
                    {kpi.label}
                  </div>
                  <div
                    className={`text-[17px] font-mono font-bold tabular-nums flex items-center gap-0.5 ${kpi.colorClass}`}
                  >
                    <span>{kpi.value}</span>
                    {statutory.available &&
                      (kpi.value.startsWith('-') ? (
                        <ArrowDownRight className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                      ))}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate font-mono tabular-nums">
                    {kpi.unit}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Inline Calculation Basis & Provenance Inspector */}
          {activeKpiDetail && (
            <div className="px-3.5 py-2.5 rounded-xl bg-[#0a1438] border border-sky-400/35 text-[11px] text-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="space-y-0.5">
                <div className="font-semibold text-sky-200">
                  {activeKpiDetail.label} · {activeKpiDetail.classification}
                </div>
                <div className="text-slate-300">{activeKpiDetail.basis}</div>
                <div className="text-slate-400">Source: {activeKpiDetail.source}</div>
              </div>
              <button
                type="button"
                onClick={() => setInspectedKpi(null)}
                className="text-sky-300 hover:underline self-start sm:self-center shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Chart Tabs + Inline Series Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-400/15 pb-2">
            <div className="flex items-center gap-1" role="tablist" aria-label="Economic impact charts">
              {(
                [
                  { id: 'overview', label: 'Impact Overview' },
                  { id: 'prices', label: 'Price Trends' },
                  { id: 'trade', label: 'Trade Balance' },
                ] as { id: ImpactChartTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={chartTab === tab.id}
                  onClick={() => setChartTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    chartTab === tab.id
                      ? 'bg-gradient-to-r from-violet-600/90 to-indigo-600/90 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/[0.05]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {chartTab === 'overview' && (
              <div className="flex items-center gap-3 text-[10.5px] text-slate-300">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" aria-hidden="true" />
                  Farmer
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-amber-400 inline-block" aria-hidden="true" />
                  Consumer
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-0.5 bg-sky-400 inline-block" aria-hidden="true" />
                  Trade
                </span>
              </div>
            )}
          </div>

          {/* Interactive Recharts Container */}
          <div className="h-[190px] w-full">
            {!statutory.available ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 border border-dashed border-indigo-400/20 rounded-xl">
                Chart unavailable until a verified statutory tariff schedule is selected.
              </div>
            ) : chartTab === 'overview' ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeline} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="horizon" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1335',
                      border: '1px solid rgba(99,132,255,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="farmerIncomePct"
                    name="Farmer Income %"
                    stroke="#34d399"
                    strokeWidth={2.4}
                    dot={{ r: 3.5, fill: '#34d399' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="consumerPricePct"
                    name="Consumer Price %"
                    stroke="#fbbf24"
                    strokeWidth={2.2}
                    dot={{ r: 3.5, fill: '#fbbf24' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="tradeBalancePct"
                    name="Trade Balance %"
                    stroke="#38bdf8"
                    strokeWidth={2.2}
                    dot={{ r: 3.5, fill: '#38bdf8' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : chartTab === 'prices' ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timeline} margin={{ top: 8, right: 10, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="retailFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="landedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="horizon" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1335',
                      border: '1px solid rgba(99,132,255,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="retailPriceInrPerL"
                    name="Retail Price (₹/L)"
                    stroke="#fbbf24"
                    fill="url(#retailFill)"
                    strokeWidth={2.2}
                  />
                  <Area
                    type="monotone"
                    dataKey="landedCostInrPerL"
                    name="Landed Cost (₹/L)"
                    stroke="#38bdf8"
                    fill="url(#landedFill)"
                    strokeWidth={2.2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeline} margin={{ top: 8, right: 10, left: -4, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="horizon" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={(v) => `$${v}M`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b1335',
                      border: '1px solid rgba(99,132,255,0.35)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="importBillUsdM"
                    name="Import Bill ($M)"
                    fill="#6366f1"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: FIVE AI POLICY AGENTS */}
        <section
          aria-labelledby="panel-ai-agents"
          className="xl:col-span-3 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-300" />
              <h2 id="panel-ai-agents" className="text-base font-display font-bold text-white">
                AI Policy Agents
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">5 Active</span>
          </div>

          <div className="space-y-2 flex-1">
            {agents.map((agent) => {
              const Icon = AGENT_ICONS[agent.id];
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => onInspectAgent(agent)}
                  className="w-full text-left p-2.5 rounded-xl bg-[#0b1335]/90 hover:bg-[#121e4f] border border-indigo-400/20 hover:border-sky-400/45 transition-all flex items-center gap-3 group"
                >
                  <div
                    className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${AGENT_ICON_COLORS[agent.id]}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-xs font-semibold text-white truncate">
                        {agent.name}
                      </span>
                      <span className="text-[10px] font-mono text-sky-300 shrink-0 tabular-nums">
                        {agent.stance === 'Conditional Support' ? 'Conditional' : agent.stance}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {agent.roleTitle}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('debate')}
            className="w-full py-2 px-3 rounded-xl bg-indigo-950/80 hover:bg-indigo-900/70 border border-indigo-400/35 text-xs font-medium text-sky-200 flex items-center justify-center gap-2 transition-colors"
          >
            <MessageSquare className="w-3.5 h-3.5 text-sky-300" />
            Open Full Debate Room
          </button>
        </section>
      </div>

      {/* ROW 2: Panel 3 (Multi-Agent Debate Preview) | Panel 4 (Policy Alternatives) | Panel 5 (Final Recommendation) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        {/* PANEL 3: MULTI-AGENT DEBATE ROOM PREVIEW */}
        <section
          aria-labelledby="panel-debate-preview"
          className="xl:col-span-5 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-mono font-bold text-white flex items-center justify-center shrink-0">
                3
              </span>
              <h2 id="panel-debate-preview" className="text-base font-display font-bold text-white">
                Multi-Agent Debate Room
              </h2>
            </div>
            <span className="text-[11px] text-sky-300 font-medium">
              {debate.source === 'gemini-enriched' ? 'Gemini Synthesis Ready' : '7-Stage Deterministic'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
            {/* Agent Statements Stream */}
            <div className="sm:col-span-7 space-y-2">
              {agents.slice(0, 3).map((agent) => {
                const Icon = AGENT_ICONS[agent.id];
                return (
                  <button
                    key={agent.id}
                    type="button"
                    onClick={() => onInspectAgent(agent)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#0b1335]/90 hover:bg-[#111c4a] border border-indigo-400/20 transition-colors flex items-start gap-2.5"
                  >
                    <div
                      className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${AGENT_ICON_COLORS[agent.id]}`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-sky-200">{agent.name}</div>
                      <p className="text-[11px] text-slate-300 leading-snug line-clamp-2 mt-0.5">
                        &ldquo;{agent.headline}&rdquo;
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Preserved Minority Opinion Box */}
            <div className="sm:col-span-5 p-3.5 rounded-xl bg-gradient-to-b from-[#151e4a] to-[#0c1333] border border-amber-400/30 flex flex-col justify-between gap-2.5">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                  Minority Opinion
                </div>
                <p className="text-[11px] text-slate-200 leading-relaxed mt-2">
                  <strong className="text-white">{debate.minorityOpinion.agentName}:</strong>{' '}
                  {debate.minorityOpinion.proposedAlternative}.
                </p>
                <p className="text-[10.5px] text-slate-400 mt-1.5 leading-snug line-clamp-3">
                  {debate.minorityOpinion.reasoning}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('debate')}
                className="w-full py-1.5 px-3 rounded-lg bg-indigo-500/25 hover:bg-indigo-500/35 border border-indigo-400/35 text-xs font-medium text-sky-100 flex items-center justify-center gap-1 transition-colors"
              >
                View Debate <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* PANEL 4: POLICY ALTERNATIVES */}
        <section
          aria-labelledby="panel-policy-alternatives"
          className="xl:col-span-4 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-xs font-mono font-bold text-white flex items-center justify-center shrink-0">
                4
              </span>
              <h2 id="panel-policy-alternatives" className="text-base font-display font-bold text-white">
                Policy Alternatives
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">Select to simulate</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5 flex-1">
            {topThreeAlts.map((pkg) => {
              const isSelected = pkg.code === selectedAltCode;
              const barHeights = [
                Math.min(100, Math.max(22, Math.abs(pkg.farmerIncomeDeltaPct) * 6)),
                Math.min(100, Math.max(20, Math.abs(pkg.consumerPriceDeltaPct) * 14)),
                Math.min(100, Math.max(25, Math.abs(pkg.tradeBalanceDeltaPct) * 8)),
                Math.min(100, Math.max(30, Math.abs(pkg.selfRelianceDeltaPp) * 20)),
              ];
              return (
                <button
                  key={pkg.code}
                  type="button"
                  onClick={() => onSelectAlternative(pkg)}
                  aria-pressed={isSelected}
                  className={`relative p-3 rounded-xl text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'glass-panel-highlight'
                      : 'bg-[#0b1335]/85 border border-indigo-400/20 hover:border-sky-400/45'
                  }`}
                >
                  {isSelected && (
                    <span
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-sky-400 text-slate-950 flex items-center justify-center shadow-md"
                      aria-hidden="true"
                    >
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                  <div>
                    <div className="text-xs font-display font-bold text-white">
                      {pkg.code}. +{pkg.proposedTariffChangePct}%
                    </div>
                    <div className="text-[10.5px] text-sky-300 mt-0.5">{pkg.shortTag}</div>
                  </div>

                  {/* Mini trade-off bars */}
                  <div className="flex items-end gap-1 h-10 my-2 px-1" aria-hidden="true">
                    {barHeights.map((h, i) => (
                      <div
                        key={i}
                        style={{ height: `${h}%` }}
                        className={`flex-1 rounded-t-sm ${
                          i === 0
                            ? 'bg-emerald-400/80'
                            : i === 1
                            ? 'bg-amber-400/80'
                            : i === 2
                            ? 'bg-sky-400/80'
                            : 'bg-violet-400/80'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="text-[10px] text-slate-300 leading-tight">
                    {pkg.balanceNote}
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="w-full py-2 px-4 rounded-xl bg-gradient-to-r from-violet-600/85 to-indigo-600/85 hover:from-violet-500 hover:to-indigo-500 text-xs font-semibold text-white flex items-center justify-center gap-2 transition-all"
          >
            <Scale className="w-3.5 h-3.5" />
            Compare All 5 Policy Packages
          </button>
        </section>

        {/* PANEL 5: FINAL RECOMMENDATION & HUMAN APPROVAL */}
        <section
          aria-labelledby="panel-final-recommendation"
          className="xl:col-span-3 glass-panel rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-xs font-mono font-bold text-white flex items-center justify-center shrink-0">
                5
              </span>
              <h2 id="panel-final-recommendation" className="text-base font-display font-bold text-white">
                Final Recommendation
              </h2>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-display font-bold text-white leading-snug">
                Review Option {activeAlt?.code ?? 'B'} ({scenario.proposedTariffChangePct >= 0 ? '+' : ''}
                {scenario.proposedTariffChangePct}%)
              </div>
              <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                {commodity.shortName} · {scenario.originCountry}
              </div>
            </div>
          </div>

          <ul className="space-y-1.5 text-[11.5px] text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                Farmer Income:{' '}
                <strong className="font-mono text-emerald-300 tabular-nums">
                  {farmer.farmerIncomeDeltaPct >= 0 ? '+' : ''}
                  {farmer.farmerIncomeDeltaPct.toFixed(1)}%
                </strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                Retail Price:{' '}
                <strong className="font-mono text-amber-300 tabular-nums">
                  {consumer.retailPriceDeltaPct >= 0 ? '+' : ''}
                  {consumer.retailPriceDeltaPct.toFixed(1)}%
                </strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>
                Trade Balance:{' '}
                <strong className="font-mono text-sky-300 tabular-nums">
                  {tradeMacro.tradeBalanceDeltaPct >= 0 ? '+' : ''}
                  {tradeMacro.tradeBalanceDeltaPct.toFixed(1)}%
                </strong>
              </span>
            </li>
          </ul>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={onOpenApprovalModal}
              disabled={!statutory.available}
              className="w-full py-2.5 px-4 rounded-xl approve-gradient disabled:opacity-40 text-xs font-display font-semibold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              Submit for Human Approval <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <p className="text-[10px] text-center text-slate-400">
              Authorised human review required before adoption.
            </p>
          </div>
        </section>
      </div>

      {/* BOTTOM QUICK INNOVATIONS MODULE BAR — Matching reference bottom strip */}
      <section aria-label="Advanced Policy Modules" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5 pt-1">
        {(
          [
            {
              section: 'blackswan',
              title: 'Black Swan',
              subtitle: 'Stress Testing',
              icon: CloudLightning,
              color: 'text-amber-300',
            },
            {
              section: 'insights',
              title: 'Microsimulation',
              subtitle: 'Farmers & Households',
              icon: Users,
              color: 'text-sky-300',
            },
            {
              section: 'explorer',
              title: 'Policy Alternatives',
              subtitle: 'Side-by-Side Matrix',
              icon: Scale,
              color: 'text-violet-300',
            },
            {
              section: 'evidence',
              title: 'Evidence Provenance',
              subtitle: 'CBIC & CACP Sources',
              icon: FileSearch,
              color: 'text-cyan-300',
            },
            {
              section: 'audit',
              title: 'Audit Trail',
              subtitle: 'Decisions & Briefs',
              icon: FileCheck2,
              color: 'text-emerald-300',
            },
            {
              section: 'settings',
              title: 'TrueFoundry',
              subtitle: 'Gateway & FastAPI',
              icon: Cpu,
              color: 'text-indigo-300',
            },
          ] as const
        ).map((mod) => {
          const Icon = mod.icon;
          return (
            <button
              key={mod.section}
              type="button"
              onClick={() => onNavigate(mod.section)}
              className="glass-panel hover:border-sky-400/50 rounded-xl px-3.5 py-2.5 flex items-center gap-3 text-left transition-all group"
            >
              <div className="p-2 rounded-lg bg-[#0d163c] border border-indigo-400/20 group-hover:border-sky-400/40">
                <Icon className={`w-4 h-4 ${mod.color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{mod.title}</div>
                <div className="text-[10.5px] text-slate-400 truncate">{mod.subtitle}</div>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
};
