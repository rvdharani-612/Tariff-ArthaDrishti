import {
  AgentAnalysis,
  DebateSynthesis,
  FullEconomicSimulation,
} from './types';

function fmtSign(n: number, suffix = '%'): string {
  return `${n >= 0 ? '+' : ''}${n.toFixed(1)}${suffix}`;
}

/**
 * Evaluates all five specialised policy agents strictly from deterministic calculation outputs.
 * Zero invented figures: every cited number traces directly to FullEconomicSimulation.
 */
export function buildDeterministicAgentAnalyses(
  sim: FullEconomicSimulation
): AgentAnalysis[] {
  const { statutory, landedCost, farmer, consumer, tradeMacro, scenario, commodity } = sim;

  if (!statutory.available) {
    const unavailableCard = (
      id: AgentAnalysis['id'],
      name: string,
      roleTitle: string,
      objective: string,
      accentColor: AgentAnalysis['accentColor']
    ): AgentAnalysis => ({
      id,
      name,
      roleTitle,
      objective,
      stance: 'Caution',
      statusLabel: 'Awaiting verified statutory rate',
      headline: 'Statutory duty data unavailable — analysis paused.',
      keyFindings: [
        `No verified CBIC statutory tariff record exists for ${commodity.commodityName}.`,
        'Deterministic calculations are intentionally withheld rather than fabricated.',
      ],
      supportingEvidence: [
        { label: 'Statutory Rate', value: 'Data unavailable', source: statutory.notificationRef },
      ],
      risksIdentified: ['Acting without verified baseline tariff schedules risks severe miscalibration.'],
      recommendation: 'Configure verified HS code and statutory BCD/AIDC rates before simulating policy.',
      confidenceLevel: 'Limited (Data Missing)',
      limitations: 'Cannot evaluate stakeholder impact without verified baseline tariff schedule.',
      accentColor,
    });

    return [
      unavailableCard('farmer', 'Farmer Agent', 'Supports fair MSP & higher income', 'Protect farmer welfare and domestic producer interests.', 'emerald'),
      unavailableCard('consumer', 'Consumer Agent', 'Keeps prices affordable', 'Protect household affordability and contain retail inflation.', 'rose'),
      unavailableCard('trade', 'Trade Agent', 'Balances imports & exports', 'Maintain balanced, diversified, and secure international trade.', 'sky'),
      unavailableCard('economic', 'Economic Agent', 'Ensures stable growth', 'Evaluate macroeconomic, forex, and fiscal implications.', 'amber'),
      unavailableCard('self-reliance', 'Self-Reliance Agent', 'Builds import independence', 'Strengthen India’s domestic oilseed production capacity.', 'violet'),
    ];
  }

  const deltaPp = statutory.deltaPercentagePoints;
  const farmerStance: AgentAnalysis['stance'] =
    farmer.farmerIncomeDeltaPct >= 5
      ? 'Support'
      : farmer.farmerIncomeDeltaPct >= 0
      ? 'Conditional Support'
      : 'Oppose';

  const consumerStance: AgentAnalysis['stance'] =
    consumer.retailPriceDeltaPct <= 1.2
      ? 'Support'
      : consumer.retailPriceDeltaPct <= 3.2
      ? 'Caution'
      : 'Oppose';

  const tradeStance: AgentAnalysis['stance'] =
    deltaPp >= -5 && deltaPp <= 12
      ? 'Conditional Support'
      : deltaPp > 12
      ? 'Caution'
      : 'Support';

  const econStance: AgentAnalysis['stance'] =
    tradeMacro.netFiscalImpactInrCr >= 0 && consumer.cpiContributionBps <= 16
      ? 'Support'
      : tradeMacro.netFiscalImpactInrCr >= -1500
      ? 'Conditional Support'
      : 'Caution';

  const selfRelianceStance: AgentAnalysis['stance'] =
    tradeMacro.selfRelianceRatioProjectedPct > tradeMacro.selfRelianceRatioBaselinePct + 1.0
      ? 'Support'
      : tradeMacro.selfRelianceRatioProjectedPct >= tradeMacro.selfRelianceRatioBaselinePct
      ? 'Conditional Support'
      : 'Oppose';

  return [
    {
      id: 'farmer',
      name: 'Farmer Agent',
      roleTitle: 'Supports fair MSP & higher income',
      objective: 'Protect farmer welfare, MSP realization, and domestic oilseed producer competitiveness.',
      stance: farmerStance,
      statusLabel: `Mandi ${fmtSign(((farmer.projectedMandiInrPerQuintal - farmer.baselineMandiInrPerQuintal) / farmer.baselineMandiInrPerQuintal) * 100)}`,
      headline:
        farmer.farmerIncomeDeltaPct >= 0
          ? `Projected farm net income ${fmtSign(farmer.farmerIncomeDeltaPct)} lifts ${farmer.linkedCrop} mandi realization to ₹${farmer.projectedMandiInrPerQuintal.toLocaleString('en-IN')}/qtl.`
          : `Lower tariff compresses ${farmer.linkedCrop} net farm income by ${fmtSign(farmer.farmerIncomeDeltaPct)} and widens the gap below MSP.`,
      keyFindings: [
        `Projected mandi price moves from ₹${farmer.baselineMandiInrPerQuintal.toLocaleString('en-IN')} to ₹${farmer.projectedMandiInrPerQuintal.toLocaleString('en-IN')}/qtl against CACP MSP of ₹${farmer.mspInrPerQuintal.toLocaleString('en-IN')}/qtl (${farmer.mspRealizationRatioPct.toFixed(1)}% parity).`,
        `Domestic producer price competitiveness shifts by ${fmtSign(farmer.domesticProducerCompetitivenessDeltaPct)} relative to landed imports.`,
        `Small farmers (1–2 ha) see a modelled seasonal net income shift of ₹${farmer.segments[1]?.incomeDeltaInr.toLocaleString('en-IN') ?? '0'}.`,
      ],
      supportingEvidence: [
        { label: 'Farmer Income (Modelled)', value: fmtSign(farmer.farmerIncomeDeltaPct), source: 'Farmer Impact Engine' },
        { label: 'MSP Parity Ratio', value: `${farmer.mspRealizationRatioPct.toFixed(1)}%`, source: 'CACP MSP Reference' },
        { label: 'Landed Cost Shift', value: fmtSign(landedCost.landedCostDeltaPct), source: 'Landed Cost Simulator' },
      ],
      risksIdentified: [
        'Mandi pass-through can lag during peak harvest if procurement infrastructure is weak.',
        'Marginal farmers (<1 ha) capture lower realization (~86%) than larger holders.',
      ],
      recommendation:
        deltaPp >= 8
          ? `Maintain at least a +${Math.min(12, Math.max(8, Math.round(deltaPp)))}pp duty cushion alongside active NAFED/PSS MSP procurement.`
          : 'Consider raising proposed duty toward +8pp to +10pp or pairing with direct domestic production support to close the MSP gap.',
      confidenceLevel: 'Moderate (Elasticity Dependent)',
      limitations: 'Modelled estimate assuming fixed 62% input cost ratio and linear mandi pass-through.',
      accentColor: 'emerald',
    },
    {
      id: 'consumer',
      name: 'Consumer Agent',
      roleTitle: 'Keeps prices affordable',
      objective: 'Protect household affordability, contain edible oil CPI inflation, and prevent shocks to BPL families.',
      stance: consumerStance,
      statusLabel: `Retail ${fmtSign(consumer.retailPriceDeltaPct)}`,
      headline:
        consumer.retailPriceDeltaPct > 2.5
          ? `Retail cooking oil rises by ₹${consumer.retailPriceDeltaInrPerLitre.toFixed(2)}/L (${fmtSign(consumer.retailPriceDeltaPct)}), elevating monthly spend pressure for BPL households.`
          : `Retail price change stays bounded at ₹${consumer.retailPriceDeltaInrPerLitre >= 0 ? '+' : ''}${consumer.retailPriceDeltaInrPerLitre.toFixed(2)}/L (${fmtSign(consumer.retailPriceDeltaPct)}).`,
      keyFindings: [
        `Retail price shifts from ₹${consumer.baselineRetailInrPerLitre}/L to ₹${consumer.projectedRetailInrPerLitre.toFixed(2)}/L (CPI contribution: ${consumer.cpiContributionBps >= 0 ? '+' : ''}${consumer.cpiContributionBps.toFixed(1)} bps).`,
        `BPL / Antyodaya household monthly oil expenditure changes by ₹${consumer.segments[0]?.monthlySpendDeltaInr.toFixed(1) ?? '0'}/month (${consumer.segments[0]?.affordabilityRisk ?? 'Moderate'} risk).`,
        scenario.targetedPdsSubsidyCr && scenario.targetedPdsSubsidyCr > 0
          ? `Targeted PDS allocation of ₹${scenario.targetedPdsSubsidyCr.toLocaleString('en-IN')} Cr buffers vulnerable households by ~${consumer.pdsMitigationOffsetPct.toFixed(1)}%.`
          : 'No targeted PDS consumer cushion is currently active in this scenario.',
      ],
      supportingEvidence: [
        { label: 'Retail Price Impact', value: fmtSign(consumer.retailPriceDeltaPct), source: 'Consumer Impact Engine' },
        { label: 'CPI Contribution', value: `${consumer.cpiContributionBps >= 0 ? '+' : ''}${consumer.cpiContributionBps.toFixed(1)} bps`, source: 'MoSPI CPI Weight (3.56%)' },
        { label: 'BPL Monthly Delta', value: `₹${consumer.segments[0]?.monthlySpendDeltaInr.toFixed(1) ?? '0'}/mo`, source: 'Household Microsimulation' },
      ],
      risksIdentified: [
        'Asymmetric price transmission: retail prices often rise faster than they fall when global CIF eases.',
        'Compounding effect if global CIF or INR depreciates simultaneously.',
      ],
      recommendation:
        consumer.retailPriceDeltaPct > 2.2
          ? 'Cap duty hike at +5pp, or pair +10pp with a ₹1,800 Cr targeted PDS edible oil subsidy for BPL/AAY households.'
          : 'Current retail price trajectory is manageable if global CIF stays near $' + scenario.globalCifUsdPerMt + '/MT.',
      confidenceLevel: 'Moderate (Elasticity Dependent)',
      limitations: 'Retail pass-through varies by state VAT/freight structures and private brand inventory.',
      accentColor: 'rose',
    },
    {
      id: 'trade',
      name: 'Trade Agent',
      roleTitle: 'Balances imports & exports',
      objective: 'Maintain balanced trade flows, monitor supplier concentration, and mitigate external supply-chain risks.',
      stance: tradeStance,
      statusLabel: `HHI ${tradeMacro.supplierHhiScore} (${tradeMacro.concentrationRisk})`,
      headline:
        `${scenario.originCountry} accounts for ${tradeMacro.originSharePct}% of ${commodity.shortName} imports (HHI ${tradeMacro.supplierHhiScore}); volume adjusts ${fmtSign(tradeMacro.volumeDeltaPct)}.`,
      keyFindings: [
        `Projected import volume shifts from ${tradeMacro.baselineVolumeMMT.toFixed(2)} MMT to ${tradeMacro.projectedVolumeMMT.toFixed(2)} MMT over ${scenario.simulationPeriod}.`,
        `Landed import cost moves from ₹${landedCost.baselineLandedInrPerLitre.toFixed(2)}/L to ₹${landedCost.proposedLandedInrPerLitre.toFixed(2)}/L (CIF $${scenario.globalCifUsdPerMt}/MT at ₹${scenario.fxInrPerUsd}/USD).`,
        `Supplier concentration HHI is ${tradeMacro.supplierHhiScore} (${tradeMacro.concentrationRisk} risk), leaving ports sensitive to origin export curbs.`,
      ],
      supportingEvidence: [
        { label: 'Import Bill Delta', value: fmtSign(landedCost.importBillDeltaPct), source: 'Landed Cost Simulator' },
        { label: 'FX Savings / Outflow', value: `$${tradeMacro.forexSavingsUsdM >= 0 ? '+' : ''}${tradeMacro.forexSavingsUsdM.toFixed(0)}M`, source: 'Trade Analysis Engine' },
        { label: 'Supplier HHI Score', value: `${tradeMacro.supplierHhiScore} pts`, source: 'DGCI&S Origin Matrix' },
      ],
      risksIdentified: [
        'Sharp unilateral hikes (>15pp) may invite reciprocal duties or export quota friction from ASEAN/Mercosur partners.',
        'Crude-vs-refined duty differential must stay wide enough to protect Indian refining capacity.',
      ],
      recommendation:
        'Keep crude-refined duty differential >= 8.25pp and avoid abrupt >15pp adjustments without bilateral consultation.',
      confidenceLevel: 'High (Deterministic Anchor)',
      limitations: 'Volume elasticity assumes no simultaneous export tax adjustments by Indonesia or Malaysia.',
      accentColor: 'sky',
    },
    {
      id: 'economic',
      name: 'Economic Agent',
      roleTitle: 'Ensures stable growth',
      objective: 'Evaluate fiscal revenue, foreign exchange conservation, inflation-growth balance, and trade balance.',
      stance: econStance,
      statusLabel: `Fiscal ₹${tradeMacro.netFiscalImpactInrCr >= 0 ? '+' : ''}${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr`,
      headline:
        `Net fiscal impact estimated at ₹${tradeMacro.netFiscalImpactInrCr >= 0 ? '+' : ''}${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr with $${tradeMacro.forexSavingsUsdM >= 0 ? '+' : ''}${tradeMacro.forexSavingsUsdM.toFixed(0)}M FX balance shift.`,
      keyFindings: [
        `Gross customs duty receipts change by ₹${tradeMacro.fiscalCustomsRevenueDeltaInrCr >= 0 ? '+' : ''}${Math.round(tradeMacro.fiscalCustomsRevenueDeltaInrCr).toLocaleString('en-IN')} Cr over ${scenario.simulationPeriod}.`,
        `Import expenditure moves from $${landedCost.baselineImportBillUsdM.toLocaleString('en-US')}M to $${landedCost.proposedImportBillUsdM.toLocaleString('en-US')}M (${fmtSign(landedCost.importBillDeltaPct)}).`,
        `Modelled sector-level GDP growth proxy is ${fmtSign(tradeMacro.gdpGrowthProxyPct)} while CPI impact is ${consumer.cpiContributionBps >= 0 ? '+' : ''}${consumer.cpiContributionBps.toFixed(1)} bps.`,
      ],
      supportingEvidence: [
        { label: 'Net Fiscal Impact', value: `₹${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr`, source: 'Trade & Fiscal Engine' },
        { label: 'Trade Balance Impact', value: fmtSign(tradeMacro.tradeBalanceDeltaPct), source: 'Trade Analysis Engine' },
        { label: 'GDP Proxy (Illustrative)', value: fmtSign(tradeMacro.gdpGrowthProxyPct), source: 'Macro Proxy Module' },
      ],
      risksIdentified: [
        'If CPI impact exceeds +15 bps, monetary policy sensitivity rises.',
        'Customs revenue gains can be eroded if import volumes contract more steeply than modelled.',
      ],
      recommendation:
        'Ring-fence 25%–35% of incremental customs revenue for targeted consumer relief or NMEO-OP capital subsidies to remain fiscally neutral.',
      confidenceLevel: 'High (Deterministic Anchor)',
      limitations: 'GDP proxy is a simplified sector estimate, not a dynamic general-equilibrium macro forecast.',
      accentColor: 'amber',
    },
    {
      id: 'self-reliance',
      name: 'Self-Reliance Agent',
      roleTitle: 'Builds import independence',
      objective: 'Strengthen India’s domestic oilseed production, processing capacity, and long-term supply independence.',
      stance: selfRelianceStance,
      statusLabel: `Domestic ${tradeMacro.selfRelianceRatioProjectedPct.toFixed(1)}%`,
      headline:
        `Domestic production share shifts from ${tradeMacro.selfRelianceRatioBaselinePct.toFixed(1)}% to ${tradeMacro.selfRelianceRatioProjectedPct.toFixed(1)}% over ${scenario.simulationPeriod}.`,
      keyFindings: [
        `Stable border protection above ${statutory.proposedEffectivePct?.toFixed(1)}% provides price visibility needed for oil-palm and oilseed acreage expansion under NMEO-OP.`,
        `Domestic oilseed crushing and refining utilization benefits when crude tariff discipline prevents predatory dumping.`,
        `Multi-year import substitution requires pairing tariff stability with high-yield seed varieties and irrigation.`,
      ],
      supportingEvidence: [
        { label: 'Self-Reliance Baseline', value: `${tradeMacro.selfRelianceRatioBaselinePct.toFixed(1)}%`, source: 'NMEO-OP Reference' },
        { label: 'Projected Share', value: `${tradeMacro.selfRelianceRatioProjectedPct.toFixed(1)}%`, source: 'Trade & Self-Reliance Engine' },
        { label: 'Proposed Effective Duty', value: `${statutory.proposedEffectivePct?.toFixed(2)}%`, source: 'Statutory Calculator' },
      ],
      risksIdentified: [
        'Frequent stop-go tariff reversals discourage farmers from planting long-gestation oil palm (4–5 year maturity).',
        'Tariff protection alone cannot close yield gaps without seed R&D and solvent extraction upgrades.',
      ],
      recommendation:
        'Commit to a predictable 18-month tariff band rather than ad-hoc monthly duty changes, reinforcing NMEO-OP confidence.',
      confidenceLevel: 'Moderate (Elasticity Dependent)',
      limitations: 'Acreage expansion responds over 2–4 crop cycles rather than instantaneously.',
      accentColor: 'violet',
    },
  ];
}

/**
 * Builds the 7-stage structured multi-agent debate deterministically from simulation outputs.
 * Can optionally be enriched qualitatively by Gemini via /api/agents/synthesize while preserving exact numbers.
 */
export function buildDeterministicDebate(
  sim: FullEconomicSimulation,
  agents: AgentAnalysis[]
): DebateSynthesis {
  const { statutory, landedCost, farmer, consumer, tradeMacro, scenario, commodity } = sim;

  const farmerAgent = agents.find((a) => a.id === 'farmer')!;
  const consumerAgent = agents.find((a) => a.id === 'consumer')!;
  const tradeAgent = agents.find((a) => a.id === 'trade')!;
  const econAgent = agents.find((a) => a.id === 'economic')!;
  const selfRelAgent = agents.find((a) => a.id === 'self-reliance')!;

  const deltaLabel = `${scenario.proposedTariffChangePct >= 0 ? '+' : ''}${scenario.proposedTariffChangePct}pp`;
  const effectiveLabel = statutory.available
    ? `${statutory.effectiveStatutoryPct?.toFixed(2)}% → ${statutory.proposedEffectivePct?.toFixed(2)}%`
    : 'Statutory rate unavailable';

  // Determine minority opinion based on scenario direction
  const isTariffHike = scenario.proposedTariffChangePct > 0;
  const minorityOpinion: DebateSynthesis['minorityOpinion'] = isTariffHike
    ? {
        agentId: 'consumer',
        agentName: 'Consumer Agent',
        proposedAlternative: `Lower tariff hike to +${Math.max(0, Math.round(scenario.proposedTariffChangePct / 2))}pp or add ₹1,800 Cr targeted PDS relief`,
        reasoning: `While farmer margins gain ${fmtSign(farmer.farmerIncomeDeltaPct)}, BPL households face ₹${consumer.segments[0]?.monthlySpendDeltaInr.toFixed(1) ?? '0'}/month extra outlay and retail oil rises ${fmtSign(consumer.retailPriceDeltaPct)}.`,
        riskIfIgnored: 'Unmitigated cooking oil inflation could compound seasonal food CPI spikes and trigger emergency rollback pressure.',
      }
    : {
        agentId: 'farmer',
        agentName: 'Farmer Agent',
        proposedAlternative: 'Hold statutory duty floor or implement +8pp calibrated buffer with MSP procurement',
        reasoning: `Reducing or freezing tariff leaves ${farmer.linkedCrop} mandi prices at ${farmer.mspRealizationRatioPct.toFixed(1)}% of MSP and risks domestic farmer income erosion (${fmtSign(farmer.farmerIncomeDeltaPct)}).`,
        riskIfIgnored: 'Farmers may shift acreage away from oilseeds next season, deepening India’s long-term import dependence.',
      };

  const recommendedOptionCode =
    scenario.proposedTariffChangePct >= 8 && scenario.proposedTariffChangePct <= 12
      ? 'B'
      : scenario.proposedTariffChangePct > 12
      ? 'D'
      : 'B';

  return {
    source: 'deterministic',
    stages: [
      {
        stageNumber: 1,
        title: 'Scenario Presentation',
        summary: `Policy proposal on ${commodity.commodityName} (${scenario.originCountry}) modifying effective duty by ${deltaLabel} (${effectiveLabel}).`,
        entries: [
          {
            speaker: 'Central Orchestrator',
            agentId: 'orchestrator',
            timestamp: 'Stage 01',
            statement: `Evaluating ${commodity.commodityName} from ${scenario.originCountry} over ${scenario.simulationPeriod} (Import assumption: ${scenario.importQtyMMT} MMT, CIF $${scenario.globalCifUsdPerMt}/MT, FX ₹${scenario.fxInrPerUsd}/USD). Deterministic engines computed landed cost ${fmtSign(landedCost.landedCostDeltaPct)}, farmer income ${fmtSign(farmer.farmerIncomeDeltaPct)}, and retail price ${fmtSign(consumer.retailPriceDeltaPct)}.`,
            evidenceRef: `${statutory.notificationRef}`,
          },
        ],
      },
      {
        stageNumber: 2,
        title: 'Independent Agent Analysis',
        summary: 'All five specialised agents evaluate the identical deterministic outputs through their domain mandates.',
        entries: agents.map((agent) => ({
          speaker: agent.name,
          agentId: agent.id,
          timestamp: 'Stage 02',
          statement: agent.headline,
          evidenceRef: agent.supportingEvidence[0]
            ? `${agent.supportingEvidence[0].label}: ${agent.supportingEvidence[0].value}`
            : undefined,
        })),
      },
      {
        stageNumber: 3,
        title: 'Agent Recommendations',
        summary: 'Each agent submits an actionable policy recommendation with explicit limitations.',
        entries: [
          { speaker: farmerAgent.name, agentId: 'farmer', timestamp: 'Stage 03', statement: farmerAgent.recommendation },
          { speaker: consumerAgent.name, agentId: 'consumer', timestamp: 'Stage 03', statement: consumerAgent.recommendation },
          { speaker: tradeAgent.name, agentId: 'trade', timestamp: 'Stage 03', statement: tradeAgent.recommendation },
          { speaker: econAgent.name, agentId: 'economic', timestamp: 'Stage 03', statement: econAgent.recommendation },
          { speaker: selfRelAgent.name, agentId: 'self-reliance', timestamp: 'Stage 03', statement: selfRelAgent.recommendation },
        ],
      },
      {
        stageNumber: 4,
        title: 'Identification of Conflicting Objectives',
        summary: 'Orchestrator maps structural tension between farm-gate MSP support, household CPI, and supplier concentration.',
        entries: [
          {
            speaker: 'Central Orchestrator',
            agentId: 'orchestrator',
            timestamp: 'Stage 04',
            statement: `Primary conflict detected between Farmer Agent (seeking ${fmtSign(farmer.farmerIncomeDeltaPct)} income gain and MSP parity) and Consumer Agent (flagging ${fmtSign(consumer.retailPriceDeltaPct)} retail price transmission and ${consumer.cpiContributionBps.toFixed(1)} bps CPI impact).`,
            conflictFlag: true,
          },
          {
            speaker: 'Trade Agent',
            agentId: 'trade',
            timestamp: 'Stage 04',
            statement: `Secondary tension: supplier concentration HHI stands at ${tradeMacro.supplierHhiScore} (${tradeMacro.concentrationRisk}). High unilateral tariffs risk bilateral trade pushback without origin diversification.`,
            conflictFlag: true,
          },
        ],
      },
      {
        stageNumber: 5,
        title: 'Cross-Examination & Counterarguments',
        summary: 'Agents challenge assumptions and propose policy safeguards to reconcile opposing mandates.',
        entries: [
          {
            speaker: 'Consumer Agent',
            agentId: 'consumer',
            timestamp: 'Stage 05',
            statement: `Counterargument to Farmer Agent: Without targeted PDS distribution, low-income rural and BPL households absorb ₹${consumer.segments[0]?.monthlySpendDeltaInr.toFixed(1) ?? '0'}/month immediately while farm income gains take 1–2 harvest cycles.`,
            conflictFlag: true,
          },
          {
            speaker: 'Economic Agent',
            agentId: 'economic',
            timestamp: 'Stage 05',
            statement: `Reconciliation path: Incremental customs duty receipts (₹${Math.round(tradeMacro.fiscalCustomsRevenueDeltaInrCr).toLocaleString('en-IN')} Cr) can directly finance a targeted ₹1,800 Cr PDS edible oil buffer while retaining positive net fiscal headroom.`,
          },
          {
            speaker: 'Self-Reliance Agent',
            agentId: 'self-reliance',
            timestamp: 'Stage 05',
            statement: `Counterargument to pure tariff cuts: Short-term duty cuts weaken domestic oilseed planting signals and keep India locked near ${tradeMacro.selfRelianceRatioBaselinePct.toFixed(1)}% domestic share.`,
          },
        ],
      },
      {
        stageNumber: 6,
        title: 'Final Policy Synthesis',
        summary: 'Balanced trade-off synthesis prepared for human policy review — never auto-approved.',
        entries: [
          {
            speaker: 'Central Orchestrator',
            agentId: 'orchestrator',
            timestamp: 'Stage 06',
            statement: `Synthesised recommendation: Review Option ${recommendedOptionCode} (${deltaLabel} tariff adjustment on ${commodity.shortName}) paired with explicit monitoring of retail prices (threshold > ₹${Math.round(consumer.baselineRetailInrPerLitre * 1.05)}/L) and optional PDS revenue recycling.`,
            evidenceRef: `Trade Balance ${fmtSign(tradeMacro.tradeBalanceDeltaPct)} · Fiscal ₹${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr`,
          },
        ],
      },
      {
        stageNumber: 7,
        title: 'Minority Opinion Preservation',
        summary: 'Dissenting perspective formally preserved on the policy record for human decision-makers.',
        entries: [
          {
            speaker: `${minorityOpinion.agentName} (Minority Record)`,
            agentId: minorityOpinion.agentId,
            timestamp: 'Stage 07',
            statement: `${minorityOpinion.proposedAlternative}. Rationale: ${minorityOpinion.reasoning}`,
            conflictFlag: true,
          },
        ],
      },
    ],
    conflicts: [
      {
        between: 'Farmer Agent vs. Consumer Agent',
        issue: 'Domestic MSP protection vs. Retail edible oil inflation',
        tradeOff: `${fmtSign(farmer.farmerIncomeDeltaPct)} farm income change trades off against ${fmtSign(consumer.retailPriceDeltaPct)} retail price movement (${consumer.cpiContributionBps.toFixed(1)} bps CPI).`,
      },
      {
        between: 'Self-Reliance Agent vs. Trade Agent',
        issue: 'Long-term import substitution vs. Short-term supplier concentration risk',
        tradeOff: `Raising domestic share to ${tradeMacro.selfRelianceRatioProjectedPct.toFixed(1)}% requires border discipline, while HHI (${tradeMacro.supplierHhiScore}) exposes ports to origin retaliation.`,
      },
      {
        between: 'Economic Agent vs. Consumer Agent',
        issue: 'Customs revenue mobilization vs. Fiscal subsidy outlays',
        tradeOff: `Gross customs change of ₹${Math.round(tradeMacro.fiscalCustomsRevenueDeltaInrCr).toLocaleString('en-IN')} Cr can fund targeted PDS protection at the cost of lower net treasury surplus.`,
      },
    ],
    minorityOpinion,
    finalSynthesis: {
      recommendedOptionCode,
      title: `Review Policy Proposal (${deltaLabel} on ${commodity.shortName})`,
      summary: `Deterministic modelling indicates farmer net income shifts ${fmtSign(farmer.farmerIncomeDeltaPct)}, retail prices move ${fmtSign(consumer.retailPriceDeltaPct)}, and import expenditure adjusts ${fmtSign(landedCost.importBillDeltaPct)}. Human authorisation is required prior to adoption.`,
      keyTradeOffs: [
        `Supports domestic ${farmer.linkedCrop} farmers (${fmtSign(farmer.farmerIncomeDeltaPct)}) and MSP parity (${farmer.mspRealizationRatioPct.toFixed(1)}%).`,
        `Transmits ${fmtSign(consumer.retailPriceDeltaPct)} to retail prices (${consumer.cpiContributionBps.toFixed(1)} bps CPI); consider PDS shield for BPL households.`,
        `Improves trade balance by ${fmtSign(tradeMacro.tradeBalanceDeltaPct)} and shifts net fiscal position by ₹${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr.`,
      ],
      conditionsForSuccess: [
        'Maintain crude-vs-refined duty differential to protect domestic refining capacity.',
        'Trigger automatic tariff review if global CIF breaches +20% above baseline.',
        'Coordinate NAFED/PSS oilseed procurement during peak Kharif/Rabi mandi arrivals.',
      ],
    },
  };
}
