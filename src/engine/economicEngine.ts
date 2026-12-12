import {
  ORIGIN_SHARE_BY_COMMODITY,
  STATUTORY_TARIFF_SCHEDULES,
} from './referenceData';
import {
  AgentId,
  BlackSwanResult,
  BlackSwanShockConfig,
  ConsumerImpactResult,
  FarmerImpactResult,
  FarmerSegmentImpact,
  FullEconomicSimulation,
  HouseholdSegmentImpact,
  LandedCostResult,
  PolicyAlternativePackage,
  PolicyScenarioInput,
  SimulationPeriod,
  StatutoryTariffResult,
  TimelinePoint,
  TradeMacroResult,
} from './types';

const LITRES_PER_MT_EDIBLE_OIL = 1090; // ~0.917 kg/L density
const PORT_HANDLING_USD_PER_MT = 34; // Insurance, unloading, port demurrage & clearance baseline
const PERIOD_MULTIPLIER: Record<SimulationPeriod, number> = {
  '3M': 0.25,
  '6M': 0.5,
  '1Y': 1.0,
  '2Y': 2.0,
};

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * MODULE 1: Statutory Tariff Calculator
 * Computes verified statutory duty independently from hypothetical proposed tariff changes.
 * Never mutates the underlying statutory tariff record.
 */
export function calculateStatutoryTariff(
  scenario: PolicyScenarioInput
): StatutoryTariffResult {
  const schedule = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];

  if (
    !schedule ||
    !schedule.available ||
    schedule.bcdPct === null ||
    schedule.aidcPct === null ||
    schedule.swsRatePct === null
  ) {
    return {
      available: false,
      unavailableReason: 'Data unavailable — configuration required',
      hsCode: schedule?.hsCode ?? 'Unknown',
      bcdPct: null,
      aidcPct: null,
      swsPct: null,
      effectiveStatutoryPct: null,
      proposedEffectivePct: null,
      deltaPercentagePoints: scenario.proposedTariffChangePct,
      notificationRef: schedule?.notificationRef ?? 'Data unavailable — configuration required',
      snapshotDate: schedule?.snapshotDate ?? 'Unverified',
      classification: 'Data Unavailable',
    };
  }

  const baseDutySum = schedule.bcdPct + schedule.aidcPct;
  const swsPct = round2(baseDutySum * (schedule.swsRatePct / 100));
  const effectiveStatutoryPct = round2(baseDutySum + swsPct);
  const proposedEffectivePct = round2(
    Math.max(0, effectiveStatutoryPct + scenario.proposedTariffChangePct)
  );

  return {
    available: true,
    hsCode: schedule.hsCode,
    bcdPct: schedule.bcdPct,
    aidcPct: schedule.aidcPct,
    swsPct,
    effectiveStatutoryPct,
    proposedEffectivePct,
    deltaPercentagePoints: round2(proposedEffectivePct - effectiveStatutoryPct),
    notificationRef: schedule.notificationRef,
    snapshotDate: schedule.snapshotDate,
    classification: 'Deterministic Calculation',
  };
}

/**
 * MODULE 2: Landed Cost Simulator
 * Deterministic rupee and USD landed cost computation from CIF, FX, duties, and port charges.
 */
export function simulateLandedCost(
  scenario: PolicyScenarioInput,
  statutory: StatutoryTariffResult,
  freightSurchargeUsdPerMt = 0
): LandedCostResult {
  if (!statutory.available || statutory.effectiveStatutoryPct === null || statutory.proposedEffectivePct === null) {
    return {
      available: false,
      cifInrPerMt: 0,
      portHandlingInrPerMt: 0,
      baselineDutyInrPerMt: 0,
      proposedDutyInrPerMt: 0,
      baselineLandedInrPerMt: 0,
      proposedLandedInrPerMt: 0,
      baselineLandedInrPerLitre: 0,
      proposedLandedInrPerLitre: 0,
      landedCostDeltaPct: 0,
      baselineImportBillUsdM: 0,
      proposedImportBillUsdM: 0,
      baselineImportBillInrCr: 0,
      proposedImportBillInrCr: 0,
      importBillDeltaPct: 0,
      classification: 'Data Unavailable',
      formulaSummary: 'Statutory duty unavailable — landed cost calculation halted.',
    };
  }

  const schedule = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];
  const periodFactor = PERIOD_MULTIPLIER[scenario.simulationPeriod];
  const effectiveCifUsd = Math.max(100, scenario.globalCifUsdPerMt + freightSurchargeUsdPerMt);
  const cifInrPerMt = round2(effectiveCifUsd * scenario.fxInrPerUsd);
  const portHandlingInrPerMt = round2(PORT_HANDLING_USD_PER_MT * scenario.fxInrPerUsd);

  const baselineDutyInrPerMt = round2(cifInrPerMt * (statutory.effectiveStatutoryPct / 100));
  const proposedDutyInrPerMt = round2(cifInrPerMt * (statutory.proposedEffectivePct / 100));

  const baselineLandedInrPerMt = round2(cifInrPerMt + baselineDutyInrPerMt + portHandlingInrPerMt);
  const proposedLandedInrPerMt = round2(cifInrPerMt + proposedDutyInrPerMt + portHandlingInrPerMt);

  const baselineLandedInrPerLitre = round2(baselineLandedInrPerMt / LITRES_PER_MT_EDIBLE_OIL);
  const proposedLandedInrPerLitre = round2(proposedLandedInrPerMt / LITRES_PER_MT_EDIBLE_OIL);

  const landedCostDeltaPct = round2(
    ((proposedLandedInrPerMt - baselineLandedInrPerMt) / baselineLandedInrPerMt) * 100
  );

  // Import bill accounts for demand volume response to landed price shift
  const volumeResponsePct = landedCostDeltaPct * schedule.importPriceElasticity;
  const clampedVolMultiplier = Math.max(0.55, Math.min(1.45, 1 + volumeResponsePct / 100));

  const periodQtyMMT = scenario.importQtyMMT * periodFactor;
  // 1 MMT * USD/MT = USD Million
  const baselineImportBillUsdM = round1(periodQtyMMT * effectiveCifUsd);
  const proposedImportBillUsdM = round1(periodQtyMMT * clampedVolMultiplier * effectiveCifUsd);

  // 1 Crore = 10 Million INR; USD M * FX / 10 = INR Crore
  const baselineImportBillInrCr = round1((baselineImportBillUsdM * scenario.fxInrPerUsd) / 10);
  const proposedImportBillInrCr = round1((proposedImportBillUsdM * scenario.fxInrPerUsd) / 10);

  const importBillDeltaPct = round2(
    ((proposedImportBillUsdM - baselineImportBillUsdM) / Math.max(1, baselineImportBillUsdM)) * 100
  );

  return {
    available: true,
    cifInrPerMt,
    portHandlingInrPerMt,
    baselineDutyInrPerMt,
    proposedDutyInrPerMt,
    baselineLandedInrPerMt,
    proposedLandedInrPerMt,
    baselineLandedInrPerLitre,
    proposedLandedInrPerLitre,
    landedCostDeltaPct,
    baselineImportBillUsdM,
    proposedImportBillUsdM,
    baselineImportBillInrCr,
    proposedImportBillInrCr,
    importBillDeltaPct,
    classification: 'Deterministic Calculation',
    formulaSummary:
      'Landed Cost (₹/MT) = (CIF USD/MT × FX) × (1 + Effective Duty%) + Port Clearance (₹/MT); ₹/L = ₹/MT ÷ 1,090',
  };
}

const REFERENCE_FX_INR_PER_USD = 84.5;

function computeReferenceLandedInrPerMt(
  commodityId: PolicyScenarioInput['commodityId'],
  effectiveStatutoryPct: number
): number {
  const schedule = STATUTORY_TARIFF_SCHEDULES[commodityId];
  const refCifInr = schedule.defaultGlobalCifUsdPerMt * REFERENCE_FX_INR_PER_USD;
  const refPortInr = PORT_HANDLING_USD_PER_MT * REFERENCE_FX_INR_PER_USD;
  return refCifInr * (1 + effectiveStatutoryPct / 100) + refPortInr;
}

/**
 * MODULE 3: Farmer Impact Engine
 * Estimates domestic oilseed mandi realization, MSP coverage, and segmented farm net margin.
 */
export function calculateFarmerImpact(
  scenario: PolicyScenarioInput,
  statutory: StatutoryTariffResult,
  landedCost: LandedCostResult,
  domesticCropDropPct = 0
): FarmerImpactResult {
  const schedule = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];
  if (!statutory.available || !landedCost.available || statutory.effectiveStatutoryPct === null) {
    return {
      available: false,
      linkedCrop: schedule.domesticCropLinked,
      mspInrPerQuintal: 0,
      baselineMandiInrPerQuintal: 0,
      projectedMandiInrPerQuintal: 0,
      farmerIncomeDeltaPct: 0,
      domesticProducerCompetitivenessDeltaPct: 0,
      mspRealizationRatioPct: 0,
      segments: [],
      classification: 'Data Unavailable',
      assumptions: ['Requires verified statutory duty schedule to model price transmission.'],
    };
  }

  const refLandedInrPerMt = computeReferenceLandedInrPerMt(
    scenario.commodityId,
    statutory.effectiveStatutoryPct
  );
  const totalLandedShiftPct = round2(
    ((landedCost.proposedLandedInrPerMt - refLandedInrPerMt) / refLandedInrPerMt) * 100
  );

  // Domestic support bonus (e.g. seed subsidy / procurement support)
  const supportBoostPct = ((scenario.domesticProductionSupportCr ?? 0) / 5000) * 2.4;
  // Mandi realization responds to total landed cost shift (tariff + CIF/FX/freight) via commodity pass-through elasticity
  const priceTransmissionPct = totalLandedShiftPct * schedule.farmerPassThrough;
  const projectedMandiInrPerQuintal = round1(
    schedule.currentMandiPriceInrPerQuintal * (1 + priceTransmissionPct / 100)
  );

  // Net farm income has operating leverage (~1.45x gross revenue change since ~62% costs are fixed/input)
  const yieldFactor = Math.max(0.5, 1 - domesticCropDropPct / 100);
  const grossRevenueFactor =
    (projectedMandiInrPerQuintal / schedule.currentMandiPriceInrPerQuintal) * yieldFactor;
  const baseNetMarginRatio = 0.38;
  const newNetMarginRatio = grossRevenueFactor - 0.62;
  const rawNetIncomeDeltaPct = ((newNetMarginRatio - baseNetMarginRatio) / baseNetMarginRatio) * 100;
  const farmerIncomeDeltaPct = round1(rawNetIncomeDeltaPct + supportBoostPct);

  const domesticProducerCompetitivenessDeltaPct = round1(
    totalLandedShiftPct * 0.85 + supportBoostPct * 0.7
  );
  const mspRealizationRatioPct = round1(
    (projectedMandiInrPerQuintal / Math.max(1, schedule.domesticMspInrPerQuintal)) * 100
  );

  const segmentTemplates: {
    segment: FarmerSegmentImpact['segment'];
    avgAreaHa: number;
    yieldQtlPerHa: number;
    costPerHa: number;
    marketAccessFactor: number;
  }[] = [
    { segment: 'Marginal (<1 ha)', avgAreaHa: 0.65, yieldQtlPerHa: 12.2, costPerHa: 38500, marketAccessFactor: 0.86 },
    { segment: 'Small (1–2 ha)', avgAreaHa: 1.45, yieldQtlPerHa: 13.5, costPerHa: 40500, marketAccessFactor: 0.94 },
    { segment: 'Medium (2–10 ha)', avgAreaHa: 4.2, yieldQtlPerHa: 14.8, costPerHa: 42500, marketAccessFactor: 1.02 },
    { segment: 'Large (>10 ha)', avgAreaHa: 12.5, yieldQtlPerHa: 15.6, costPerHa: 44000, marketAccessFactor: 1.08 },
  ];

  const segments: FarmerSegmentImpact[] = segmentTemplates.map((tpl) => {
    const baseOutputQtl = tpl.avgAreaHa * tpl.yieldQtlPerHa;
    const adjOutputQtl = baseOutputQtl * yieldFactor;
    const totalCost = tpl.avgAreaHa * tpl.costPerHa;
    const basePrice = schedule.currentMandiPriceInrPerQuintal * tpl.marketAccessFactor;
    const projPrice = projectedMandiInrPerQuintal * tpl.marketAccessFactor;

    const baselineNetIncomeInr = Math.round(baseOutputQtl * basePrice - totalCost);
    const supportPerHa = ((scenario.domesticProductionSupportCr ?? 0) / 5000) * 1800;
    const projectedNetIncomeInr = Math.round(
      adjOutputQtl * projPrice - totalCost + tpl.avgAreaHa * supportPerHa
    );
    const incomeDeltaInr = projectedNetIncomeInr - baselineNetIncomeInr;
    const incomeDeltaPct = round1(
      (incomeDeltaInr / Math.max(1, Math.abs(baselineNetIncomeInr))) * 100
    );

    const mspRatio = projPrice / schedule.domesticMspInrPerQuintal;
    const mspGapStatus: FarmerSegmentImpact['mspGapStatus'] =
      mspRatio >= 1.0 ? 'Above MSP' : mspRatio >= 0.95 ? 'Near MSP' : 'Below MSP';

    return {
      segment: tpl.segment,
      avgAreaHa: tpl.avgAreaHa,
      baselineNetIncomeInr,
      projectedNetIncomeInr,
      incomeDeltaInr,
      incomeDeltaPct,
      mspGapStatus,
    };
  });

  return {
    available: true,
    linkedCrop: schedule.domesticCropLinked,
    mspInrPerQuintal: schedule.domesticMspInrPerQuintal,
    baselineMandiInrPerQuintal: schedule.currentMandiPriceInrPerQuintal,
    projectedMandiInrPerQuintal,
    farmerIncomeDeltaPct,
    domesticProducerCompetitivenessDeltaPct,
    mspRealizationRatioPct,
    segments,
    classification: 'Modelled Estimate',
    assumptions: [
      `Mandi pass-through elasticity = ${(schedule.farmerPassThrough * 100).toFixed(0)}% of landed cost shift`,
      'Fixed cultivation input cost share assumed at 62% of baseline gross revenue',
      'Modelled segment estimates — not predictions for individual holdings',
    ],
  };
}

/**
 * MODULE 4: Consumer Impact Engine
 * Models retail oil price transmission, edible oil CPI contribution, and segmented household burden.
 */
export function calculateConsumerImpact(
  scenario: PolicyScenarioInput,
  statutory: StatutoryTariffResult,
  landedCost: LandedCostResult
): ConsumerImpactResult {
  const schedule = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];
  if (!statutory.available || !landedCost.available || statutory.effectiveStatutoryPct === null) {
    return {
      available: false,
      baselineRetailInrPerLitre: 0,
      projectedRetailInrPerLitre: 0,
      retailPriceDeltaPct: 0,
      retailPriceDeltaInrPerLitre: 0,
      cpiContributionBps: 0,
      householdAffordabilityDeltaPct: 0,
      pdsMitigationOffsetPct: 0,
      segments: [],
      classification: 'Data Unavailable',
      assumptions: ['Requires verified statutory duty schedule to model retail price impact.'],
    };
  }

  const refLandedInrPerMt = computeReferenceLandedInrPerMt(
    scenario.commodityId,
    statutory.effectiveStatutoryPct
  );
  const totalLandedShiftPct = round2(
    ((landedCost.proposedLandedInrPerMt - refLandedInrPerMt) / refLandedInrPerMt) * 100
  );

  const rawRetailDeltaPct = totalLandedShiftPct * schedule.consumerPassThrough;
  // Targeted PDS subsidy offsets retail burden for vulnerable households
  const pdsBudget = scenario.targetedPdsSubsidyCr ?? 0;
  const pdsMitigationOffsetPct = round2(
    Math.min(Math.max(0, rawRetailDeltaPct * 0.65), (pdsBudget / 2500) * 1.4)
  );
  const retailPriceDeltaPct = round1(rawRetailDeltaPct);
  const projectedRetailInrPerLitre = round2(
    schedule.baselineRetailInrPerLitre * (1 + retailPriceDeltaPct / 100)
  );
  const retailPriceDeltaInrPerLitre = round2(
    projectedRetailInrPerLitre - schedule.baselineRetailInrPerLitre
  );

  // Edible oils & fats CPI weight is ~3.56% (356 bps per 100% price jump)
  const cpiContributionBps = round1(retailPriceDeltaPct * 3.56);
  const householdAffordabilityDeltaPct = round1(-(retailPriceDeltaPct - pdsMitigationOffsetPct * 0.5));

  const hhTemplates: {
    segment: HouseholdSegmentImpact['segment'];
    monthlyLitres: number;
    monthlyIncomeInr: number;
    pdsEligible: boolean;
  }[] = [
    { segment: 'BPL / Antyodaya', monthlyLitres: 3.2, monthlyIncomeInr: 11500, pdsEligible: true },
    { segment: 'Low-Income Rural', monthlyLitres: 4.0, monthlyIncomeInr: 22000, pdsEligible: true },
    { segment: 'Middle-Income Urban', monthlyLitres: 4.8, monthlyIncomeInr: 62000, pdsEligible: false },
    { segment: 'High-Income Urban', monthlyLitres: 5.2, monthlyIncomeInr: 165000, pdsEligible: false },
  ];

  const segments: HouseholdSegmentImpact[] = hhTemplates.map((hh) => {
    const effectivePrice =
      hh.pdsEligible && pdsBudget > 0
        ? Math.max(
            schedule.baselineRetailInrPerLitre * 0.96,
            projectedRetailInrPerLitre - (pdsMitigationOffsetPct / 100) * schedule.baselineRetailInrPerLitre * 1.4
          )
        : projectedRetailInrPerLitre;

    const baselineMonthlySpendInr = round1(hh.monthlyLitres * schedule.baselineRetailInrPerLitre);
    const projectedMonthlySpendInr = round1(hh.monthlyLitres * effectivePrice);
    const monthlySpendDeltaInr = round1(projectedMonthlySpendInr - baselineMonthlySpendInr);
    const incomeShareImpactBps = round1((monthlySpendDeltaInr / hh.monthlyIncomeInr) * 10000);

    let affordabilityRisk: HouseholdSegmentImpact['affordabilityRisk'] = 'Low';
    if (incomeShareImpactBps >= 35) affordabilityRisk = 'High';
    else if (incomeShareImpactBps >= 20) affordabilityRisk = 'Elevated';
    else if (incomeShareImpactBps >= 8) affordabilityRisk = 'Moderate';

    return {
      segment: hh.segment,
      monthlyConsumptionLitres: hh.monthlyLitres,
      monthlyIncomeInr: hh.monthlyIncomeInr,
      baselineMonthlySpendInr,
      projectedMonthlySpendInr,
      monthlySpendDeltaInr,
      incomeShareImpactBps,
      affordabilityRisk,
    };
  });

  return {
    available: true,
    baselineRetailInrPerLitre: schedule.baselineRetailInrPerLitre,
    projectedRetailInrPerLitre,
    retailPriceDeltaPct,
    retailPriceDeltaInrPerLitre,
    cpiContributionBps,
    householdAffordabilityDeltaPct,
    pdsMitigationOffsetPct,
    segments,
    classification: 'Modelled Estimate',
    assumptions: [
      `Retail pass-through = ${(schedule.consumerPassThrough * 100).toFixed(0)}% (accounts for domestic blending & packaging margin)`,
      'CPI contribution uses 3.56% Oils & Fats weight in All-India Consumer Price Index',
      'Modelled household estimates — not individual household forecasts',
    ],
  };
}

/**
 * MODULE 5: Trade Analysis & Macro-Fiscal Engine
 * Computes volume elasticity response, HHI supplier concentration, FX impact, fiscal customs receipts, and self-reliance shift.
 */
export function analyzeTradeAndMacro(
  scenario: PolicyScenarioInput,
  statutory: StatutoryTariffResult,
  landedCost: LandedCostResult,
  supplyAvailabilityDropPct = 0
): TradeMacroResult {
  const schedule = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];
  if (!statutory.available || !landedCost.available || statutory.effectiveStatutoryPct === null || statutory.proposedEffectivePct === null) {
    return {
      available: false,
      baselineVolumeMMT: 0,
      projectedVolumeMMT: 0,
      volumeDeltaPct: 0,
      originSharePct: 0,
      supplierHhiScore: 0,
      concentrationRisk: 'Moderate',
      forexSavingsUsdM: 0,
      fiscalCustomsRevenueDeltaInrCr: 0,
      netFiscalImpactInrCr: 0,
      tradeBalanceDeltaPct: 0,
      gdpGrowthProxyPct: 0,
      selfRelianceRatioBaselinePct: 0,
      selfRelianceRatioProjectedPct: 0,
      classification: 'Data Unavailable',
      assumptions: ['Requires verified statutory tariff schedule.'],
    };
  }

  const periodFactor = PERIOD_MULTIPLIER[scenario.simulationPeriod];
  const shares = ORIGIN_SHARE_BY_COMMODITY[scenario.commodityId];
  const originSharePct = shares[scenario.originCountry] ?? 10;

  // Herfindahl-Hirschman Index (0 - 10,000) across origin shares
  const supplierHhiScore = Math.round(
    Object.values(shares).reduce((acc, s) => acc + s * s, 0)
  );
  const concentrationRisk: TradeMacroResult['concentrationRisk'] =
    supplierHhiScore >= 3200 ? 'High' : supplierHhiScore >= 2000 ? 'Moderate' : 'Low';

  const baselineVolumeMMT = round2(scenario.importQtyMMT * periodFactor);
  const elasticityShiftPct = landedCost.landedCostDeltaPct * schedule.importPriceElasticity;
  const supplyConstraintFactor = Math.max(0.55, 1 - supplyAvailabilityDropPct / 100);
  const projectedVolumeMMT = round2(
    Math.max(0.1, baselineVolumeMMT * (1 + elasticityShiftPct / 100) * supplyConstraintFactor)
  );
  const volumeDeltaPct = round1(
    ((projectedVolumeMMT - baselineVolumeMMT) / Math.max(0.01, baselineVolumeMMT)) * 100
  );

  // Positive forexSavingsUsdM = lower FX outflow (improvement in CAD / trade balance)
  const forexSavingsUsdM = round1(
    landedCost.baselineImportBillUsdM - landedCost.proposedImportBillUsdM
  );

  // Customs duty receipts (₹ Crore): Duty INR/MT * Volume MMT / 10
  // Note: 1 MMT = 1e6 MT; 1 Crore = 1e7 INR => (INR/MT * MMT) / 10 = INR Crore
  const baselineCustomsInrCr = (landedCost.baselineDutyInrPerMt * baselineVolumeMMT) / 10;
  const proposedCustomsInrCr = (landedCost.proposedDutyInrPerMt * projectedVolumeMMT) / 10;
  const fiscalCustomsRevenueDeltaInrCr = round1(proposedCustomsInrCr - baselineCustomsInrCr);

  const outlays = (scenario.targetedPdsSubsidyCr ?? 0) + (scenario.domesticProductionSupportCr ?? 0);
  const netFiscalImpactInrCr = round1(fiscalCustomsRevenueDeltaInrCr - outlays);

  const tradeBalanceDeltaPct = round1(-landedCost.importBillDeltaPct);

  // Simplified illustrative agri-GDP / trade balance proxy (explicitly labelled as modelled proxy)
  const domesticBoostTerm = Math.max(-0.4, Math.min(0.9, statutory.deltaPercentagePoints * 0.045));
  const inflationDragTerm = Math.max(-0.5, Math.min(0.4, -landedCost.landedCostDeltaPct * 0.012));
  const supportTerm = ((scenario.domesticProductionSupportCr ?? 0) / 5000) * 0.08;
  const gdpGrowthProxyPct = round2(
    Math.max(-0.6, Math.min(1.2, domesticBoostTerm + inflationDragTerm + supportTerm))
  );

  const selfRelianceShiftPp = round2(
    Math.max(
      -4.5,
      Math.min(
        8.5,
        statutory.deltaPercentagePoints * 0.22 + ((scenario.domesticProductionSupportCr ?? 0) / 3000) * 1.1
      )
    )
  );
  const selfRelianceRatioBaselinePct = schedule.domesticProductionSharePct;
  const selfRelianceRatioProjectedPct = round1(
    Math.max(10, Math.min(85, selfRelianceRatioBaselinePct + selfRelianceShiftPp))
  );

  return {
    available: true,
    baselineVolumeMMT,
    projectedVolumeMMT,
    volumeDeltaPct,
    originSharePct,
    supplierHhiScore,
    concentrationRisk,
    forexSavingsUsdM,
    fiscalCustomsRevenueDeltaInrCr,
    netFiscalImpactInrCr,
    tradeBalanceDeltaPct,
    gdpGrowthProxyPct,
    selfRelianceRatioBaselinePct,
    selfRelianceRatioProjectedPct,
    classification: 'Modelled Estimate',
    assumptions: [
      `Import price elasticity of demand = ${schedule.importPriceElasticity}`,
      `Supplier HHI calculated from commodity origin share distribution (${supplierHhiScore} pts)`,
      'GDP growth impact is a simplified sector-proxy estimate, not a full CGE macroeconomic forecast',
    ],
  };
}

/**
 * Generates deterministic multi-horizon trajectory (Today, 1M, 3M, 6M, 1Y) for charts.
 */
export function generateImpactTimeline(
  landedCost: LandedCostResult,
  farmer: FarmerImpactResult,
  consumer: ConsumerImpactResult,
  tradeMacro: TradeMacroResult
): TimelinePoint[] {
  const horizons: { label: TimelinePoint['horizon']; farmerPhase: number; consumerPhase: number; tradePhase: number }[] = [
    { label: 'Today', farmerPhase: 0.15, consumerPhase: 0.25, tradePhase: 0.1 },
    { label: '1M', farmerPhase: 0.42, consumerPhase: 0.55, tradePhase: 0.35 },
    { label: '3M', farmerPhase: 0.72, consumerPhase: 0.82, tradePhase: 0.65 },
    { label: '6M', farmerPhase: 0.9, consumerPhase: 0.94, tradePhase: 0.86 },
    { label: '1Y', farmerPhase: 1.0, consumerPhase: 1.0, tradePhase: 1.0 },
  ];

  return horizons.map((h) => ({
    horizon: h.label,
    farmerIncomePct: round1(farmer.farmerIncomeDeltaPct * h.farmerPhase),
    consumerPricePct: round1(consumer.retailPriceDeltaPct * h.consumerPhase),
    tradeBalancePct: round1(tradeMacro.tradeBalanceDeltaPct * h.tradePhase),
    landedCostInrPerL: round2(
      landedCost.baselineLandedInrPerLitre +
        (landedCost.proposedLandedInrPerLitre - landedCost.baselineLandedInrPerLitre) * h.consumerPhase
    ),
    retailPriceInrPerL: round2(
      consumer.baselineRetailInrPerLitre +
        consumer.retailPriceDeltaInrPerLitre * h.consumerPhase
    ),
    importBillUsdM: round1(
      landedCost.baselineImportBillUsdM +
        (landedCost.proposedImportBillUsdM - landedCost.baselineImportBillUsdM) * h.tradePhase
    ),
  }));
}

/**
 * Runs the complete 6-module deterministic economic simulation for a given scenario.
 */
export function runFullEconomicSimulation(
  scenario: PolicyScenarioInput,
  overrides?: {
    freightSurchargeUsdPerMt?: number;
    domesticCropDropPct?: number;
    supplyAvailabilityDropPct?: number;
  }
): FullEconomicSimulation {
  const commodity = STATUTORY_TARIFF_SCHEDULES[scenario.commodityId];
  const statutory = calculateStatutoryTariff(scenario);
  const landedCost = simulateLandedCost(
    scenario,
    statutory,
    overrides?.freightSurchargeUsdPerMt ?? 0
  );
  const farmer = calculateFarmerImpact(
    scenario,
    statutory,
    landedCost,
    overrides?.domesticCropDropPct ?? 0
  );
  const consumer = calculateConsumerImpact(scenario, statutory, landedCost);
  const tradeMacro = analyzeTradeAndMacro(
    scenario,
    statutory,
    landedCost,
    overrides?.supplyAvailabilityDropPct ?? 0
  );
  const timeline = generateImpactTimeline(landedCost, farmer, consumer, tradeMacro);

  return {
    scenario,
    commodity,
    statutory,
    landedCost,
    farmer,
    consumer,
    tradeMacro,
    timeline,
    computedAt: new Date().toISOString(),
  };
}

/**
 * MODULE 6A: Policy Alternative & Scenario Comparison Engine
 * Generates 5 distinct policy packages for side-by-side trade-off comparison.
 */
export function generatePolicyAlternatives(
  baseScenario: PolicyScenarioInput
): PolicyAlternativePackage[] {
  const specs: {
    code: string;
    name: string;
    shortTag: string;
    tariffDelta: number;
    pdsCr: number;
    prodCr: number;
    description: string;
    mainRisks: string[];
    balanceNote: string;
    recommended: boolean;
  }[] = [
    {
      code: 'A',
      name: 'Moderate Calibration (+5pp)',
      shortTag: 'Moderate',
      tariffDelta: 5,
      pdsCr: 0,
      prodCr: 0,
      description: 'Mild statutory increase cushioning retail CPI while offering incremental MSP support.',
      mainRisks: ['May fall short of lifting mandi prices above MSP during peak Kharif arrivals', 'Slower import substitution'],
      balanceNote: 'Consumer-leaning trade-off',
      recommended: false,
    },
    {
      code: 'B',
      name: 'Balanced Tariff (+10pp)',
      shortTag: 'Balanced',
      tariffDelta: 10,
      pdsCr: 0,
      prodCr: 0,
      description: 'Targets balanced farm-gate realization and import-bill moderation with contained retail transmission.',
      mainRisks: ['Modest retail edible oil price uptick for lower-income households', 'Requires monitoring supplier retaliation'],
      balanceNote: 'Balanced farmer-consumer trade-off',
      recommended: true,
    },
    {
      code: 'C',
      name: 'Protective Shield (+15pp)',
      shortTag: 'Protective',
      tariffDelta: 15,
      pdsCr: 0,
      prodCr: 0,
      description: 'Stronger domestic oilseed protection and import compression to accelerate NMEO-OP self-reliance.',
      mainRisks: ['Elevated household edible oil inflation risk', 'Potential bilateral trade friction with ASEAN/Mercosur suppliers'],
      balanceNote: 'Producer & self-reliance priority',
      recommended: false,
    },
    {
      code: 'D',
      name: 'Tariff (+10pp) + Targeted PDS Relief',
      shortTag: 'Hybrid Relief',
      tariffDelta: 10,
      pdsCr: 1800,
      prodCr: 0,
      description: 'Recycles a share of customs revenue into targeted PDS edible oil subsidy for BPL/AAY households.',
      mainRisks: ['Requires state-level PDS last-mile distribution efficiency', 'Reduces net fiscal customs surplus'],
      balanceNote: 'Shields BPL households while supporting MSP',
      recommended: false,
    },
    {
      code: 'E',
      name: 'Low Tariff (+0pp) + Domestic NMEO Support',
      shortTag: 'Non-Tariff',
      tariffDelta: 0,
      pdsCr: 0,
      prodCr: 3200,
      description: 'Maintains current statutory duty while funding oilseed seeds, procurement, and crushing capacity directly.',
      mainRisks: ['Direct fiscal expenditure burden without customs revenue offset', 'Longer gestation before farm income rises'],
      balanceNote: 'Zero retail shock; direct fiscal cost',
      recommended: false,
    },
  ];

  return specs.map((spec) => {
    const sim = runFullEconomicSimulation({
      ...baseScenario,
      proposedTariffChangePct: spec.tariffDelta,
      targetedPdsSubsidyCr: spec.pdsCr,
      domesticProductionSupportCr: spec.prodCr,
    });

    return {
      code: spec.code,
      name: spec.name,
      shortTag: spec.shortTag,
      proposedTariffChangePct: spec.tariffDelta,
      targetedPdsSubsidyCr: spec.pdsCr,
      domesticProductionSupportCr: spec.prodCr,
      description: spec.description,
      farmerIncomeDeltaPct: sim.farmer.farmerIncomeDeltaPct,
      consumerPriceDeltaPct: sim.consumer.retailPriceDeltaPct,
      importBillDeltaPct: sim.landedCost.importBillDeltaPct,
      netFiscalImpactInrCr: sim.tradeMacro.netFiscalImpactInrCr,
      tradeBalanceDeltaPct: sim.tradeMacro.tradeBalanceDeltaPct,
      selfRelianceDeltaPp: round1(
        sim.tradeMacro.selfRelianceRatioProjectedPct - sim.tradeMacro.selfRelianceRatioBaselinePct
      ),
      mainRisks: spec.mainRisks,
      assumptions: [
        `Commodity: ${sim.commodity.shortName} (${baseScenario.originCountry})`,
        `Global CIF: $${baseScenario.globalCifUsdPerMt}/MT · FX: ₹${baseScenario.fxInrPerUsd}/USD`,
      ],
      balanceNote: spec.balanceNote,
      isRecommendedBalanced: spec.recommended,
    };
  });
}

/**
 * MODULE 6B: Black Swan Stress-Testing Engine
 * Compares active policy baseline against user-configured extreme shock parameters.
 * Never invents event probabilities.
 */
export function runBlackSwanStressTest(
  baseScenario: PolicyScenarioInput,
  shock: BlackSwanShockConfig
): BlackSwanResult {
  const baseline = runFullEconomicSimulation(baseScenario);

  const shockedScenario: PolicyScenarioInput = {
    ...baseScenario,
    globalCifUsdPerMt: round1(baseScenario.globalCifUsdPerMt * (1 + shock.globalPriceShockPct / 100)),
    fxInrPerUsd: round2(baseScenario.fxInrPerUsd * (1 + shock.fxDepreciationPct / 100)),
  };

  const stressed = runFullEconomicSimulation(shockedScenario, {
    freightSurchargeUsdPerMt: shock.freightSurchargeUsdPerMt,
    domesticCropDropPct: shock.domesticCropDropPct,
    supplyAvailabilityDropPct: shock.supplyAvailabilityDropPct,
  });

  const landedCostInrPerLDelta = round2(
    stressed.landedCost.proposedLandedInrPerLitre - baseline.landedCost.proposedLandedInrPerLitre
  );
  const retailPriceInrPerLDelta = round2(
    stressed.consumer.projectedRetailInrPerLitre - baseline.consumer.projectedRetailInrPerLitre
  );
  const importBillUsdMDelta = round1(
    stressed.landedCost.proposedImportBillUsdM - baseline.landedCost.proposedImportBillUsdM
  );
  const farmerIncomePctDelta = round1(
    stressed.farmer.farmerIncomeDeltaPct - baseline.farmer.farmerIncomeDeltaPct
  );
  const cpiBpsDelta = round1(
    stressed.consumer.cpiContributionBps - baseline.consumer.cpiContributionBps
  );

  // Determine most vulnerable stakeholder deterministically
  let mostVulnerableStakeholder: BlackSwanResult['mostVulnerableStakeholder'];
  if (shock.domesticCropDropPct >= 15) {
    mostVulnerableStakeholder = {
      group: 'Marginal & Small Oilseed Farmers (Rain-fed Belts)',
      severity: 'Critical',
      explanation: `A ${shock.domesticCropDropPct}% domestic yield drop reduces net farm income by ${farmerIncomePctDelta.toFixed(1)} percentage points relative to baseline despite higher landed import costs.`,
    };
  } else if (retailPriceInrPerLDelta >= 10 || shock.globalPriceShockPct >= 20) {
    mostVulnerableStakeholder = {
      group: 'BPL / Antyodaya & Low-Income Households',
      severity: 'Critical',
      explanation: `Retail cooking oil rises by ₹${retailPriceInrPerLDelta.toFixed(2)}/L over the policy baseline (additional +${cpiBpsDelta.toFixed(1)} bps CPI pressure), disproportionately straining low-income food budgets.`,
    };
  } else {
    mostVulnerableStakeholder = {
      group: 'Domestic Refiners & Foreign Exchange Reserves',
      severity: 'High',
      explanation: `Landed import cost increases by ₹${landedCostInrPerLDelta.toFixed(2)}/L while FX import outlay shifts by $${importBillUsdMDelta >= 0 ? '+' : ''}${importBillUsdMDelta.toFixed(0)}M under the configured shock.`,
    };
  }

  const agentResponses: { agentId: AgentId; agentName: string; response: string }[] = [
    {
      agentId: 'farmer',
      agentName: 'Farmer Agent',
      response:
        shock.domesticCropDropPct > 0
          ? `Crop output loss (-${shock.domesticCropDropPct}%) dominates price gains; recommend PMFBY crop insurance acceleration alongside calibrated duty floors.`
          : `Higher CIF cost (+₹${landedCostInrPerLDelta.toFixed(2)}/L) cushions domestic oilseed realization; avoid aggressive duty cuts below MSP parity.`,
    },
    {
      agentId: 'consumer',
      agentName: 'Consumer Agent',
      response: `Retail prices rise by ₹${retailPriceInrPerLDelta.toFixed(2)}/L under this shock. Recommend automatic counter-cyclical duty trim or targeted PDS buffer release for BPL families.`,
    },
    {
      agentId: 'trade',
      agentName: 'Trade Agent',
      response: `Supplier concentration HHI is ${baseline.tradeMacro.supplierHhiScore}. With ${shock.supplyAvailabilityDropPct}% supply disruption, diversify sourcing across alternative origins and open short-term TRQs.`,
    },
    {
      agentId: 'economic',
      agentName: 'Economic Agent',
      response: `Import bill shifts by $${importBillUsdMDelta >= 0 ? '+' : ''}${importBillUsdMDelta.toFixed(0)}M and CPI adds ${cpiBpsDelta.toFixed(1)} bps. Preserve fiscal space by targeting subsidies instead of blanket waivers.`,
    },
    {
      agentId: 'self-reliance',
      agentName: 'Self-Reliance Agent',
      response: `This shock underscores India's ${100 - Math.round(baseline.tradeMacro.selfRelianceRatioBaselinePct)}% import exposure. Pair emergency relief with multi-year NMEO-OP area expansion.`,
    },
  ];

  const suggestedPolicyMitigations = [
    {
      title: 'Counter-Cyclical Tariff Cushion (-5pp Temporary Relief)',
      tariffChangePct: Math.max(-15, baseScenario.proposedTariffChangePct - 5),
      rationale: 'Absorbs part of the global CIF/FX spike to prevent sharp retail food inflation without dismantling long-term statutory floors.',
    },
    {
      title: 'Hold Tariff + Activate Targeted PDS Buffer (₹2,000 Cr)',
      tariffChangePct: baseScenario.proposedTariffChangePct,
      rationale: 'Maintains farmer price protection while shielding BPL/AAY households from the ₹' + retailPriceInrPerLDelta.toFixed(2) + '/L shock.',
    },
    {
      title: 'Origin Diversification Tariff-Rate Quota (TRQ)',
      tariffChangePct: Math.max(0, baseScenario.proposedTariffChangePct - 3),
      rationale: 'Reduces single-country bottleneck risk during export curbs or maritime chokepoint disruptions.',
    },
  ];

  return {
    shock,
    baseline,
    stressed,
    deltas: {
      landedCostInrPerLDelta,
      retailPriceInrPerLDelta,
      importBillUsdMDelta,
      farmerIncomePctDelta,
      cpiBpsDelta,
    },
    mostVulnerableStakeholder,
    agentResponses,
    suggestedPolicyMitigations,
  };
}
