/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Info, X } from 'lucide-react';
import {
  buildDeterministicAgentAnalyses,
  buildDeterministicDebate,
} from './engine/agentOrchestrator';
import {
  generatePolicyAlternatives,
  runFullEconomicSimulation,
} from './engine/economicEngine';
import { DEFAULT_SCENARIO, STATUTORY_TARIFF_SCHEDULES } from './engine/referenceData';
import {
  AgentAnalysis,
  AuditLogEntry,
  CommodityId,
  DebateSynthesis,
  NavSection,
  PolicyAlternativePackage,
  PolicyScenarioInput,
  SavedScenarioRecord,
} from './engine/types';
import { AgentDebateView } from './components/AgentDebateView';
import { AgentDetailModal } from './components/AgentDetailModal';
import { ApprovalModal } from './components/ApprovalModal';
import {
  AuthPage,
  AuthSessionUser,
  clearAuthSession,
  loadAuthSession,
} from './components/AuthPage';
import { BlackSwanView } from './components/BlackSwanView';
import { EconomicInsightsView } from './components/EconomicInsightsView';
import {
  AuditTrailView,
  EvidenceSourcesView,
  SettingsView,
} from './components/EvidenceAuditSettingsViews';
import { PolicyExplorerView } from './components/PolicyExplorerView';
import { PolicyWorkspaceView } from './components/PolicyWorkspaceView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';

const STORAGE_KEYS = {
  SAVED_SCENARIOS: 'arthadrishti_saved_scenarios_v1',
  AUDIT_LOGS: 'arthadrishti_audit_logs_v1',
  PROFILE: 'arthadrishti_profile_v1',
};

const INITIAL_AUDIT_SEED: AuditLogEntry[] = [
  {
    id: 'AUD-1001',
    timestamp: '2026-12-14T04:54:00.000Z',
    actor: 'Dr. S. Subramanian',
    actorRole: 'Senior Policy Analyst · Dept. of Commerce',
    eventType: 'SCENARIO_APPLIED',
    scenarioId: 'SCN-2026-CPO-01',
    commodityName: 'Crude Palm Oil (CPO)',
    proposedChangeLabel: '+10pp (27.5% → 37.5%)',
    summary: 'Initial baseline reference simulation loaded using verified CBIC statutory snapshot.',
    deterministicSnapshot: {
      statutoryDutyPct: 27.5,
      proposedDutyPct: 37.5,
      farmerIncomeDeltaPct: 6.4,
      consumerPriceDeltaPct: 2.6,
      importBillDeltaPct: -3.2,
      netFiscalImpactInrCr: 4990,
    },
    decisionStatus: 'Logged',
  },
];

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [authUser, setAuthUser] = useState<AuthSessionUser | null>(() => loadAuthSession());
  const [activeSection, setActiveSection] = useState<NavSection>('workspace');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [scenario, setScenario] = useState<PolicyScenarioInput>(DEFAULT_SCENARIO);
  const [selectedAltCode, setSelectedAltCode] = useState<string>('B');

  const [savedScenarios, setSavedScenarios] = useState<SavedScenarioRecord[]>(() =>
    loadFromStorage<SavedScenarioRecord[]>(STORAGE_KEYS.SAVED_SCENARIOS, [])
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    loadFromStorage<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_SEED)
  );
  const [profile, setProfile] = useState<{ name: string; role: string }>(() =>
    loadFromStorage(STORAGE_KEYS.PROFILE, {
      name: 'Dr. S. Subramanian',
      role: 'Senior Policy Analyst · Dept. of Commerce',
    })
  );

  const [inspectedAgent, setInspectedAgent] = useState<AgentAnalysis | null>(null);
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; tone: 'success' | 'info' } | null>(null);

  // Live Gemini Debate Enrichment state (cleared whenever scenario changes)
  const [geminiDebateOverride, setGeminiDebateOverride] = useState<DebateSynthesis | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesisError, setSynthesisError] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SAVED_SCENARIOS, JSON.stringify(savedScenarios));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedScenarios]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(auditLogs));
    } catch {
      // Ignore storage quota issues
    }
  }, [auditLogs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch {
      // Ignore storage quota issues
    }
  }, [profile]);

  const showToast = (message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.message === message ? null : curr));
    }, 3600);
  };

  // Deterministic 6-module economic simulation
  const simulation = useMemo(() => runFullEconomicSimulation(scenario), [scenario]);
  const agents = useMemo(() => buildDeterministicAgentAnalyses(simulation), [simulation]);
  const deterministicDebate = useMemo(
    () => buildDeterministicDebate(simulation, agents),
    [simulation, agents]
  );
  const alternatives = useMemo(() => generatePolicyAlternatives(scenario), [scenario]);

  const activeDebate = geminiDebateOverride ?? deterministicDebate;

  const appendAudit = (
    eventType: AuditLogEntry['eventType'],
    summary: string,
    extra?: {
      rationale?: string;
      decisionStatus?: AuditLogEntry['decisionStatus'];
      proposedChangeLabel?: string;
    }
  ) => {
    const nextNum = 1001 + auditLogs.length;
    const defaultLabel = simulation.statutory.available
      ? `${scenario.proposedTariffChangePct >= 0 ? '+' : ''}${scenario.proposedTariffChangePct}pp (${simulation.statutory.effectiveStatutoryPct?.toFixed(1)}% → ${simulation.statutory.proposedEffectivePct?.toFixed(1)}%)`
      : 'Statutory data unavailable';

    const entry: AuditLogEntry = {
      id: `AUD-${nextNum}`,
      timestamp: new Date().toISOString(),
      actor: profile.name,
      actorRole: profile.role,
      eventType,
      scenarioId: scenario.id,
      commodityName: simulation.commodity.commodityName,
      proposedChangeLabel: extra?.proposedChangeLabel ?? defaultLabel,
      summary,
      deterministicSnapshot: {
        statutoryDutyPct: simulation.statutory.effectiveStatutoryPct,
        proposedDutyPct: simulation.statutory.proposedEffectivePct,
        farmerIncomeDeltaPct: simulation.farmer.farmerIncomeDeltaPct,
        consumerPriceDeltaPct: simulation.consumer.retailPriceDeltaPct,
        importBillDeltaPct: simulation.landedCost.importBillDeltaPct,
        netFiscalImpactInrCr: simulation.tradeMacro.netFiscalImpactInrCr,
      },
      rationale: extra?.rationale,
      decisionStatus: extra?.decisionStatus ?? 'Logged',
    };
    setAuditLogs((prev) => [entry, ...prev]);
  };

  const handleUpdateScenario = (patch: Partial<PolicyScenarioInput>) => {
    setGeminiDebateOverride(null);
    setSynthesisError(null);
    setScenario((prev) => {
      const next = { ...prev, ...patch };
      if (patch.proposedTariffChangePct !== undefined) {
        const sched = STATUTORY_TARIFF_SCHEDULES[next.commodityId];
        next.name = `${sched.shortName} (${next.proposedTariffChangePct >= 0 ? '+' : ''}${next.proposedTariffChangePct}pp)`;
        const matchedAlt = alternatives.find(
          (a) =>
            a.proposedTariffChangePct === patch.proposedTariffChangePct &&
            (next.targetedPdsSubsidyCr ?? 0) === a.targetedPdsSubsidyCr &&
            (next.domesticProductionSupportCr ?? 0) === a.domesticProductionSupportCr
        );
        setSelectedAltCode(matchedAlt ? matchedAlt.code : 'Custom');
      }
      return next;
    });
  };

  const handleChangeCommodity = (commodityId: CommodityId) => {
    const sched = STATUTORY_TARIFF_SCHEDULES[commodityId];
    setGeminiDebateOverride(null);
    setSynthesisError(null);
    setScenario((prev) => ({
      ...prev,
      id: `SCN-${new Date().getFullYear()}-${commodityId.slice(0, 4).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`,
      name: `${sched.shortName} (${prev.proposedTariffChangePct >= 0 ? '+' : ''}${prev.proposedTariffChangePct}pp)`,
      commodityId,
      originCountry: sched.defaultOrigin,
      importQtyMMT: sched.defaultImportQtyMMT,
      globalCifUsdPerMt: sched.defaultGlobalCifUsdPerMt,
    }));
  };

  const handleResetScenario = () => {
    setGeminiDebateOverride(null);
    setSynthesisError(null);
    setScenario(DEFAULT_SCENARIO);
    setSelectedAltCode('B');
    showToast('Scenario reset to default Crude Palm Oil (+10pp) baseline.', 'info');
  };

  const handleSaveScenario = () => {
    const label = `${simulation.commodity.shortName} (${scenario.proposedTariffChangePct >= 0 ? '+' : ''}${scenario.proposedTariffChangePct}pp · ${scenario.originCountry})`;
    const record: SavedScenarioRecord = {
      id: `SAV-${Date.now().toString().slice(-5)}`,
      savedAt: new Date().toISOString(),
      input: { ...scenario, name: label },
      summary: {
        farmerIncomeDeltaPct: simulation.farmer.farmerIncomeDeltaPct,
        consumerPriceDeltaPct: simulation.consumer.retailPriceDeltaPct,
        importBillDeltaPct: simulation.landedCost.importBillDeltaPct,
        netFiscalImpactInrCr: simulation.tradeMacro.netFiscalImpactInrCr,
      },
    };
    setSavedScenarios((prev) => [record, ...prev]);
    appendAudit('SCENARIO_SAVED', `Saved scenario snapshot "${label}" for Policy Explorer benchmarking.`);
    showToast(`Saved "${label}" to Policy Explorer.`);
  };

  const handleApplyPolicy = () => {
    appendAudit(
      'SCENARIO_APPLIED',
      `Applied ${scenario.proposedTariffChangePct >= 0 ? '+' : ''}${scenario.proposedTariffChangePct}pp policy on ${simulation.commodity.shortName} (${scenario.originCountry}). Deterministic Farmer ${simulation.farmer.farmerIncomeDeltaPct >= 0 ? '+' : ''}${simulation.farmer.farmerIncomeDeltaPct}%, Consumer ${simulation.consumer.retailPriceDeltaPct >= 0 ? '+' : ''}${simulation.consumer.retailPriceDeltaPct}%.`
    );
    showToast('Policy parameters applied and recorded in Audit Trail.');
  };

  const handleSelectAlternative = (pkg: PolicyAlternativePackage) => {
    setSelectedAltCode(pkg.code);
    setGeminiDebateOverride(null);
    setSynthesisError(null);
    setScenario((prev) => ({
      ...prev,
      name: `Option ${pkg.code}: ${pkg.shortTag} (${pkg.proposedTariffChangePct >= 0 ? '+' : ''}${pkg.proposedTariffChangePct}pp)`,
      proposedTariffChangePct: pkg.proposedTariffChangePct,
      targetedPdsSubsidyCr: pkg.targetedPdsSubsidyCr,
      domesticProductionSupportCr: pkg.domesticProductionSupportCr,
    }));
    showToast(`Loaded Option ${pkg.code} (${pkg.name}) into Policy Workspace.`, 'info');
  };

  const handleRunGeminiSynthesis = async () => {
    setIsSynthesizing(true);
    setSynthesisError(null);
    try {
      const res = await fetch('/api/agents/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulation }),
      });
      const payload = await res.json();
      if (!res.ok) {
        setSynthesisError(payload?.error || 'Server could not complete Gemini qualitative synthesis.');
        return;
      }

      const llm = payload.data;
      const enriched: DebateSynthesis = {
        ...deterministicDebate,
        source: 'gemini-enriched',
        modelUsed: payload.model || 'gemini-4-hydrogen',
        stages: deterministicDebate.stages.map((stage) => {
          if (stage.stageNumber === 2 && llm?.agentArguments) {
            return {
              ...stage,
              entries: [
                { speaker: 'Farmer Agent', agentId: 'farmer', timestamp: 'Gemini Stage 02', statement: llm.agentArguments.farmer },
                { speaker: 'Consumer Agent', agentId: 'consumer', timestamp: 'Gemini Stage 02', statement: llm.agentArguments.consumer },
                { speaker: 'Trade Agent', agentId: 'trade', timestamp: 'Gemini Stage 02', statement: llm.agentArguments.trade },
                { speaker: 'Economic Agent', agentId: 'economic', timestamp: 'Gemini Stage 02', statement: llm.agentArguments.economic },
                { speaker: 'Self-Reliance Agent', agentId: 'self-reliance', timestamp: 'Gemini Stage 02', statement: llm.agentArguments.selfReliance },
              ],
            };
          }
          if (stage.stageNumber === 5 && Array.isArray(llm?.counterarguments) && llm.counterarguments.length > 0) {
            return {
              ...stage,
              entries: llm.counterarguments.map((c: { speaker: string; statement: string }) => ({
                speaker: c.speaker,
                timestamp: 'Gemini Stage 05',
                statement: c.statement,
                conflictFlag: true,
              })),
            };
          }
          if (stage.stageNumber === 6 && llm?.executiveSynthesis) {
            return {
              ...stage,
              entries: [
                {
                  speaker: 'Central Orchestrator (Gemini Synthesis)',
                  agentId: 'orchestrator',
                  timestamp: 'Gemini Stage 06',
                  statement: llm.executiveSynthesis,
                },
              ],
            };
          }
          return stage;
        }),
        minorityOpinion: {
          ...deterministicDebate.minorityOpinion,
          reasoning: llm?.minorityOpinionSummary || deterministicDebate.minorityOpinion.reasoning,
          riskIfIgnored: llm?.minorityRiskIfIgnored || deterministicDebate.minorityOpinion.riskIfIgnored,
        },
        finalSynthesis: {
          ...deterministicDebate.finalSynthesis,
          summary: llm?.executiveSynthesis || deterministicDebate.finalSynthesis.summary,
          conditionsForSuccess:
            Array.isArray(llm?.conditionsForSuccess) && llm.conditionsForSuccess.length > 0
              ? llm.conditionsForSuccess
              : deterministicDebate.finalSynthesis.conditionsForSuccess,
        },
      };

      setGeminiDebateOverride(enriched);
      appendAudit(
        'DEBATE_SYNTHESIZED',
        `Completed Gemini qualitative multi-agent debate synthesis (${payload.model}) strictly grounded in deterministic metrics.`
      );
      showToast('Gemini qualitative synthesis complete.');
    } catch {
      setSynthesisError(
        'Network error reaching /api/agents/synthesize. Deterministic multi-agent debate remains active.'
      );
    } finally {
      setIsSynthesizing(false);
    }
  };

  const handleHumanDecision = (
    decision: 'POLICY_APPROVED' | 'POLICY_REJECTED' | 'ANALYSIS_REQUESTED',
    rationale: string
  ) => {
    const statusMap: Record<typeof decision, AuditLogEntry['decisionStatus']> = {
      POLICY_APPROVED: 'Approved',
      POLICY_REJECTED: 'Rejected',
      ANALYSIS_REQUESTED: 'Further Analysis Requested',
    };
    const labelMap: Record<typeof decision, string> = {
      POLICY_APPROVED: 'Human Officer APPROVED policy recommendation',
      POLICY_REJECTED: 'Human Officer REJECTED policy proposal',
      ANALYSIS_REQUESTED: 'Human Officer requested further economic analysis',
    };

    appendAudit(decision, `${labelMap[decision]} for ${simulation.commodity.commodityName}.`, {
      rationale,
      decisionStatus: statusMap[decision],
    });
    showToast(`${statusMap[decision]} decision logged in Audit Trail.`);
  };

  const handleAuthenticated = (user: AuthSessionUser) => {
    setAuthUser(user);
    setProfile({ name: user.name, role: user.role });
  };

  const handleLogout = () => {
    clearAuthSession();
    setAuthUser(null);
  };

  if (!authUser) {
    return <AuthPage onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen flex bg-[#060a1d] text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        auditCount={auditLogs.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          scenarioName={scenario.name}
          analystName={profile.name}
          analystRole={profile.role}
          notifications={auditLogs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectSection={setActiveSection}
          onSelectCommodity={handleChangeCommodity}
          onLogout={handleLogout}
        />

        <main className="flex-1 px-4 lg:px-6 py-5 max-w-[1600px] w-full mx-auto">
          {activeSection === 'workspace' && (
            <PolicyWorkspaceView
              scenario={scenario}
              simulation={simulation}
              agents={agents}
              debate={activeDebate}
              alternatives={alternatives}
              selectedAltCode={selectedAltCode}
              onUpdateScenario={handleUpdateScenario}
              onChangeCommodity={handleChangeCommodity}
              onResetScenario={handleResetScenario}
              onSaveScenario={handleSaveScenario}
              onApplyPolicy={handleApplyPolicy}
              onSelectAlternative={handleSelectAlternative}
              onInspectAgent={setInspectedAgent}
              onOpenApprovalModal={() => setApprovalModalOpen(true)}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'insights' && (
            <EconomicInsightsView
              scenario={scenario}
              simulation={simulation}
              onUpdateScenario={handleUpdateScenario}
            />
          )}

          {activeSection === 'debate' && (
            <AgentDebateView
              simulation={simulation}
              agents={agents}
              debate={activeDebate}
              isSynthesizing={isSynthesizing}
              synthesisError={synthesisError}
              onRunGeminiSynthesis={handleRunGeminiSynthesis}
              onInspectAgent={setInspectedAgent}
              onOpenApprovalModal={() => setApprovalModalOpen(true)}
            />
          )}

          {activeSection === 'explorer' && (
            <PolicyExplorerView
              alternatives={alternatives}
              selectedAltCode={selectedAltCode}
              savedScenarios={savedScenarios}
              onApplyAlternative={(pkg) => {
                handleSelectAlternative(pkg);
                setActiveSection('workspace');
              }}
              onLoadSavedScenario={(input) => {
                setScenario(input);
                setGeminiDebateOverride(null);
                setActiveSection('workspace');
                showToast(`Loaded saved scenario "${input.name}".`, 'info');
              }}
              onDeleteSavedScenario={(id) => {
                setSavedScenarios((prev) => prev.filter((s) => s.id !== id));
                showToast('Removed saved scenario.', 'info');
              }}
            />
          )}

          {activeSection === 'blackswan' && (
            <BlackSwanView
              scenario={scenario}
              onApplyMitigation={(tariffChangePct, note) => {
                handleUpdateScenario({ proposedTariffChangePct: tariffChangePct });
                appendAudit(
                  'BLACK_SWAN_RUN',
                  `Applied Black Swan mitigation "${note}" (${tariffChangePct >= 0 ? '+' : ''}${tariffChangePct}pp) to Policy Workspace.`
                );
                setActiveSection('workspace');
                showToast(`Applied mitigation: ${note}`);
              }}
              onLogStressTest={(shockName, retailDelta, billDeltaUsdM) => {
                appendAudit(
                  'BLACK_SWAN_RUN',
                  `Stress-tested "${shockName}": Retail oil +₹${retailDelta.toFixed(2)}/L, Import bill ${billDeltaUsdM >= 0 ? '+' : ''}$${billDeltaUsdM.toFixed(0)}M vs baseline.`
                );
              }}
            />
          )}

          {activeSection === 'evidence' && <EvidenceSourcesView />}

          {activeSection === 'audit' && (
            <AuditTrailView
              logs={auditLogs}
              onClearLogs={() => {
                setAuditLogs([]);
                showToast('Cleared session audit logs.', 'info');
              }}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              analystName={profile.name}
              analystRole={profile.role}
              onUpdateProfile={(name, role) => {
                setProfile({ name, role });
                showToast('Updated authorised officer profile.');
              }}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <AgentDetailModal
        agent={inspectedAgent}
        onClose={() => setInspectedAgent(null)}
        onOpenDebate={() => setActiveSection('debate')}
      />

      <ApprovalModal
        open={approvalModalOpen}
        simulation={simulation}
        debate={activeDebate}
        analystName={profile.name}
        analystRole={profile.role}
        onClose={() => setApprovalModalOpen(false)}
        onDecision={handleHumanDecision}
      />

      {/* Non-blocking Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm px-4 py-3 rounded-xl glass-panel-highlight flex items-center gap-2.5 text-xs text-white shadow-2xl"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <Info className="w-4 h-4 text-sky-300 shrink-0" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
