import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateStatutoryTariff,
  generatePolicyAlternatives,
  runBlackSwanStressTest,
  runFullEconomicSimulation,
} from './economicEngine';
import { buildDeterministicAgentAnalyses, buildDeterministicDebate } from './agentOrchestrator';
import { BLACK_SWAN_PRESETS, DEFAULT_SCENARIO, STATUTORY_TARIFF_SCHEDULES } from './referenceData';

test('Statutory Tariff Calculator computes BCD + AIDC + 10% SWS accurately and preserves immutability', () => {
  const baselineCopy = { ...STATUTORY_TARIFF_SCHEDULES['crude-palm-oil'] };
  const result = calculateStatutoryTariff({
    ...DEFAULT_SCENARIO,
    commodityId: 'crude-palm-oil',
    proposedTariffChangePct: 10,
  });

  assert.equal(result.available, true);
  assert.equal(result.bcdPct, 20);
  assert.equal(result.aidcPct, 5);
  assert.equal(result.swsPct, 2.5);
  assert.equal(result.effectiveStatutoryPct, 27.5);
  assert.equal(result.proposedEffectivePct, 37.5);
  assert.equal(result.deltaPercentagePoints, 10);

  // Statutory schedule must never be silently mutated by proposed change
  assert.equal(STATUTORY_TARIFF_SCHEDULES['crude-palm-oil'].effectiveDutyPct, baselineCopy.effectiveDutyPct);
});

test('Statutory Tariff Calculator returns explicit unavailable state for unverified commodity', () => {
  const result = calculateStatutoryTariff({
    ...DEFAULT_SCENARIO,
    commodityId: 'custom-unverified',
    proposedTariffChangePct: 12,
  });

  assert.equal(result.available, false);
  assert.equal(result.effectiveStatutoryPct, null);
  assert.match(result.unavailableReason ?? '', /Data unavailable/i);
});

test('Full economic simulation yields consistent directional shifts for a +10pp tariff hike', () => {
  const sim = runFullEconomicSimulation({
    ...DEFAULT_SCENARIO,
    proposedTariffChangePct: 10,
  });

  assert.equal(sim.landedCost.available, true);
  assert.ok(sim.landedCost.proposedLandedInrPerMt > sim.landedCost.baselineLandedInrPerMt);
  assert.ok(sim.farmer.farmerIncomeDeltaPct > 0, 'Higher tariff should increase modelled farmer income');
  assert.ok(sim.consumer.retailPriceDeltaPct > 0, 'Higher tariff should increase modelled retail price');
  assert.ok(sim.landedCost.importBillDeltaPct < 0, 'Higher tariff should reduce modelled import bill');
  assert.equal(sim.farmer.segments.length, 4);
  assert.equal(sim.consumer.segments.length, 4);
  assert.equal(sim.timeline.length, 5);
});

test('Zero tariff change produces zero baseline-to-proposed deltas', () => {
  const sim = runFullEconomicSimulation({
    ...DEFAULT_SCENARIO,
    proposedTariffChangePct: 0,
    targetedPdsSubsidyCr: 0,
    domesticProductionSupportCr: 0,
  });

  assert.equal(sim.landedCost.landedCostDeltaPct, 0);
  assert.equal(sim.consumer.retailPriceDeltaPct, 0);
  assert.equal(sim.farmer.farmerIncomeDeltaPct, 0);
  assert.equal(sim.landedCost.importBillDeltaPct, 0);
});

test('Policy Alternative Engine generates 5 distinct packages with trade-offs', () => {
  const packages = generatePolicyAlternatives(DEFAULT_SCENARIO);
  assert.equal(packages.length, 5);
  const moderate = packages.find((p) => p.code === 'A')!;
  const protective = packages.find((p) => p.code === 'C')!;
  assert.ok(protective.farmerIncomeDeltaPct > moderate.farmerIncomeDeltaPct);
  assert.ok(protective.consumerPriceDeltaPct > moderate.consumerPriceDeltaPct);
});

test('Black Swan Stress-Testing Engine computes positive price stress delta for global price spike', () => {
  const spikePreset = BLACK_SWAN_PRESETS.find((p) => p.presetId === 'global-price-spike')!;
  const stress = runBlackSwanStressTest(DEFAULT_SCENARIO, spikePreset);

  assert.ok(stress.deltas.landedCostInrPerLDelta > 0);
  assert.ok(stress.deltas.retailPriceInrPerLDelta > 0);
  assert.ok(stress.deltas.importBillUsdMDelta > 0);
  assert.equal(stress.agentResponses.length, 5);
  assert.ok(stress.suggestedPolicyMitigations.length >= 3);
});

test('Deterministic Agent Orchestrator generates all 5 agents and 7-stage debate preserving minority opinion', () => {
  const sim = runFullEconomicSimulation(DEFAULT_SCENARIO);
  const agents = buildDeterministicAgentAnalyses(sim);
  const debate = buildDeterministicDebate(sim, agents);

  assert.equal(agents.length, 5);
  assert.equal(debate.stages.length, 7);
  assert.equal(debate.minorityOpinion.agentId, 'consumer');
  assert.ok(debate.conflicts.length >= 2);
});
