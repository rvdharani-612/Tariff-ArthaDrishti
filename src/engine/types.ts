export type NavSection =
  | 'workspace'
  | 'insights'
  | 'debate'
  | 'explorer'
  | 'blackswan'
  | 'evidence'
  | 'audit'
  | 'settings';

export type CommodityId =
  | 'crude-palm-oil'
  | 'refined-palm-oil'
  | 'crude-soybean-oil'
  | 'refined-soybean-oil'
  | 'crude-sunflower-oil'
  | 'refined-sunflower-oil'
  | 'custom-unverified';

export type OriginCountry =
  | 'Indonesia'
  | 'Malaysia'
  | 'Argentina'
  | 'Brazil'
  | 'Russia'
  | 'Ukraine'
  | 'Other';

export type SimulationPeriod = '3M' | '6M' | '1Y' | '2Y';

export type DataClassification =
  | 'Deterministic Calculation'
  | 'Modelled Estimate'
  | 'Illustrative Sample'
  | 'Data Unavailable';

export interface MetricProvenance {
  value: number | null;
  formatted: string;
  unit: string;
  classification: DataClassification;
  calculationBasis: string;
  dataSource: string;
  assumptions: string[];
}

export interface StatutoryTariffSchedule {
  commodityId: CommodityId;
  commodityName: string;
  shortName: string;
  hsCode: string;
  available: boolean;
  /** Basic Customs Duty (%) */
  bcdPct: number | null;
  /** Agriculture Infrastructure and Development Cess (%) */
  aidcPct: number | null;
  /** Social Welfare Surcharge (% of BCD + AIDC) */
  swsRatePct: number | null;
  /** Effective statutory duty = (BCD + AIDC) * (1 + SWS/100) */
  effectiveDutyPct: number | null;
  notificationRef: string;
  snapshotDate: string;
  defaultOrigin: OriginCountry;
  defaultImportQtyMMT: number;
  defaultGlobalCifUsdPerMt: number;
  domesticCropLinked: string;
  domesticMspInrPerQuintal: number;
  currentMandiPriceInrPerQuintal: number;
  domesticProductionSharePct: number;
  baselineRetailInrPerLitre: number;
  /** Tariff-to-mandi pass-through elasticity (0-1) */
  farmerPassThrough: number;
  /** Tariff-to-retail pass-through elasticity (0-1) */
  consumerPassThrough: number;
  /** Price elasticity of import demand (negative) */
  importPriceElasticity: number;
}

export interface PolicyScenarioInput {
  id: string;
  name: string;
  commodityId: CommodityId;
  originCountry: OriginCountry;
  customCountryName?: string;
  /** Proposed change in effective tariff rate (percentage points, e.g. +10 means +10pp) */
  proposedTariffChangePct: number;
  /** Annualized import volume assumption in Million Metric Tonnes */
  importQtyMMT: number;
  /** Global CIF price assumption in USD per Metric Tonne */
  globalCifUsdPerMt: number;
  /** Exchange rate assumption INR per USD */
  fxInrPerUsd: number;
  /** Simulation horizon */
  simulationPeriod: SimulationPeriod;
  /** Optional policy accompaniment */
  targetedPdsSubsidyCr?: number;
  domesticProductionSupportCr?: number;
}

export interface StatutoryTariffResult {
  available: boolean;
  unavailableReason?: string;
  hsCode: string;
  bcdPct: number | null;
  aidcPct: number | null;
  swsPct: number | null;
  effectiveStatutoryPct: number | null;
  proposedEffectivePct: number | null;
  deltaPercentagePoints: number;
  notificationRef: string;
  snapshotDate: string;
  classification: DataClassification;
}

export interface LandedCostResult {
  available: boolean;
  cifInrPerMt: number;
  portHandlingInrPerMt: number;
  baselineDutyInrPerMt: number;
  proposedDutyInrPerMt: number;
  baselineLandedInrPerMt: number;
  proposedLandedInrPerMt: number;
  baselineLandedInrPerLitre: number;
  proposedLandedInrPerLitre: number;
  landedCostDeltaPct: number;
  baselineImportBillUsdM: number;
  proposedImportBillUsdM: number;
  baselineImportBillInrCr: number;
  proposedImportBillInrCr: number;
  importBillDeltaPct: number;
  classification: DataClassification;
  formulaSummary: string;
}

export interface FarmerSegmentImpact {
  segment: 'Marginal (<1 ha)' | 'Small (1–2 ha)' | 'Medium (2–10 ha)' | 'Large (>10 ha)';
  avgAreaHa: number;
  baselineNetIncomeInr: number;
  projectedNetIncomeInr: number;
  incomeDeltaInr: number;
  incomeDeltaPct: number;
  mspGapStatus: 'Above MSP' | 'Near MSP' | 'Below MSP';
}

export interface FarmerImpactResult {
  available: boolean;
  linkedCrop: string;
  mspInrPerQuintal: number;
  baselineMandiInrPerQuintal: number;
  projectedMandiInrPerQuintal: number;
  farmerIncomeDeltaPct: number;
  domesticProducerCompetitivenessDeltaPct: number;
  mspRealizationRatioPct: number;
  segments: FarmerSegmentImpact[];
  classification: DataClassification;
  assumptions: string[];
}

export interface HouseholdSegmentImpact {
  segment: 'BPL / Antyodaya' | 'Low-Income Rural' | 'Middle-Income Urban' | 'High-Income Urban';
  monthlyConsumptionLitres: number;
  monthlyIncomeInr: number;
  baselineMonthlySpendInr: number;
  projectedMonthlySpendInr: number;
  monthlySpendDeltaInr: number;
  incomeShareImpactBps: number;
  affordabilityRisk: 'Low' | 'Moderate' | 'Elevated' | 'High';
}

export interface ConsumerImpactResult {
  available: boolean;
  baselineRetailInrPerLitre: number;
  projectedRetailInrPerLitre: number;
  retailPriceDeltaPct: number;
  retailPriceDeltaInrPerLitre: number;
  cpiContributionBps: number;
  householdAffordabilityDeltaPct: number;
  pdsMitigationOffsetPct: number;
  segments: HouseholdSegmentImpact[];
  classification: DataClassification;
  assumptions: string[];
}

export interface TradeMacroResult {
  available: boolean;
  baselineVolumeMMT: number;
  projectedVolumeMMT: number;
  volumeDeltaPct: number;
  originSharePct: number;
  supplierHhiScore: number;
  concentrationRisk: 'Low' | 'Moderate' | 'High';
  forexSavingsUsdM: number;
  fiscalCustomsRevenueDeltaInrCr: number;
  netFiscalImpactInrCr: number;
  tradeBalanceDeltaPct: number;
  gdpGrowthProxyPct: number;
  selfRelianceRatioBaselinePct: number;
  selfRelianceRatioProjectedPct: number;
  classification: DataClassification;
  assumptions: string[];
}

export interface TimelinePoint {
  horizon: 'Today' | '1M' | '3M' | '6M' | '1Y';
  farmerIncomePct: number;
  consumerPricePct: number;
  tradeBalancePct: number;
  landedCostInrPerL: number;
  retailPriceInrPerL: number;
  importBillUsdM: number;
}

export interface FullEconomicSimulation {
  scenario: PolicyScenarioInput;
  commodity: StatutoryTariffSchedule;
  statutory: StatutoryTariffResult;
  landedCost: LandedCostResult;
  farmer: FarmerImpactResult;
  consumer: ConsumerImpactResult;
  tradeMacro: TradeMacroResult;
  timeline: TimelinePoint[];
  computedAt: string;
}

export type AgentId = 'farmer' | 'consumer' | 'trade' | 'economic' | 'self-reliance';

export interface AgentAnalysis {
  id: AgentId;
  name: string;
  roleTitle: string;
  objective: string;
  stance: 'Support' | 'Conditional Support' | 'Caution' | 'Oppose';
  statusLabel: string;
  headline: string;
  keyFindings: string[];
  supportingEvidence: { label: string; value: string; source: string }[];
  risksIdentified: string[];
  recommendation: string;
  confidenceLevel: 'High (Deterministic Anchor)' | 'Moderate (Elasticity Dependent)' | 'Limited (Data Missing)';
  limitations: string;
  accentColor: 'emerald' | 'rose' | 'sky' | 'amber' | 'violet';
}

export interface DebateStage {
  stageNumber: number;
  title: string;
  summary: string;
  entries: {
    speaker: string;
    agentId?: AgentId | 'orchestrator';
    timestamp: string;
    statement: string;
    evidenceRef?: string;
    conflictFlag?: boolean;
  }[];
}

export interface DebateSynthesis {
  source: 'deterministic' | 'gemini-enriched';
  modelUsed?: string;
  stages: DebateStage[];
  conflicts: {
    between: string;
    issue: string;
    tradeOff: string;
  }[];
  minorityOpinion: {
    agentId: AgentId;
    agentName: string;
    proposedAlternative: string;
    reasoning: string;
    riskIfIgnored: string;
  };
  finalSynthesis: {
    recommendedOptionCode: string;
    title: string;
    summary: string;
    keyTradeOffs: string[];
    conditionsForSuccess: string[];
  };
}

export interface PolicyAlternativePackage {
  code: string;
  name: string;
  shortTag: string;
  proposedTariffChangePct: number;
  targetedPdsSubsidyCr: number;
  domesticProductionSupportCr: number;
  description: string;
  farmerIncomeDeltaPct: number;
  consumerPriceDeltaPct: number;
  importBillDeltaPct: number;
  netFiscalImpactInrCr: number;
  tradeBalanceDeltaPct: number;
  selfRelianceDeltaPp: number;
  mainRisks: string[];
  assumptions: string[];
  balanceNote: string;
  isRecommendedBalanced: boolean;
}

export type BlackSwanPresetId =
  | 'monsoon-failure'
  | 'global-price-spike'
  | 'supplier-export-ban'
  | 'inr-depreciation'
  | 'shipping-disruption'
  | 'sudden-supply-shortage';

export interface BlackSwanShockConfig {
  presetId: BlackSwanPresetId;
  name: string;
  description: string;
  globalPriceShockPct: number;
  fxDepreciationPct: number;
  freightSurchargeUsdPerMt: number;
  domesticCropDropPct: number;
  supplyAvailabilityDropPct: number;
  userConfigured: boolean;
}

export interface BlackSwanResult {
  shock: BlackSwanShockConfig;
  baseline: FullEconomicSimulation;
  stressed: FullEconomicSimulation;
  deltas: {
    landedCostInrPerLDelta: number;
    retailPriceInrPerLDelta: number;
    importBillUsdMDelta: number;
    farmerIncomePctDelta: number;
    cpiBpsDelta: number;
  };
  mostVulnerableStakeholder: {
    group: string;
    severity: 'High' | 'Critical' | 'Moderate';
    explanation: string;
  };
  agentResponses: { agentId: AgentId; agentName: string; response: string }[];
  suggestedPolicyMitigations: { title: string; tariffChangePct: number; rationale: string }[];
}

export interface EvidenceSourceItem {
  id: string;
  title: string;
  category:
    | 'Official Tariff Notification'
    | 'Ministry Publication'
    | 'Market Data'
    | 'Historical Dataset'
    | 'Cached Snapshot';
  authority: string;
  referenceCode: string;
  snapshotDate: string;
  freshnessStatus: 'Cached Snapshot (Verified Ref)' | 'Illustrative Baseline' | 'Configuration Required';
  usedInModules: string[];
  notes: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  actorRole: string;
  eventType:
    | 'SCENARIO_APPLIED'
    | 'SCENARIO_SAVED'
    | 'DEBATE_SYNTHESIZED'
    | 'BLACK_SWAN_RUN'
    | 'POLICY_APPROVED'
    | 'POLICY_REJECTED'
    | 'ANALYSIS_REQUESTED';
  scenarioId: string;
  commodityName: string;
  proposedChangeLabel: string;
  summary: string;
  deterministicSnapshot: {
    statutoryDutyPct: number | null;
    proposedDutyPct: number | null;
    farmerIncomeDeltaPct: number;
    consumerPriceDeltaPct: number;
    importBillDeltaPct: number;
    netFiscalImpactInrCr: number;
  };
  rationale?: string;
  decisionStatus?: 'Approved' | 'Rejected' | 'Further Analysis Requested' | 'Logged';
}

export interface SavedScenarioRecord {
  id: string;
  savedAt: string;
  input: PolicyScenarioInput;
  summary: {
    farmerIncomeDeltaPct: number;
    consumerPriceDeltaPct: number;
    importBillDeltaPct: number;
    netFiscalImpactInrCr: number;
  };
}
