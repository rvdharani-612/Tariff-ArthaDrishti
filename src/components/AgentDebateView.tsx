import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Loader2,
  MessageSquareWarning,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { AgentAnalysis, DebateSynthesis, FullEconomicSimulation } from '../engine/types';

interface AgentDebateViewProps {
  simulation: FullEconomicSimulation;
  agents: AgentAnalysis[];
  debate: DebateSynthesis;
  isSynthesizing: boolean;
  synthesisError: string | null;
  onRunGeminiSynthesis: () => void;
  onInspectAgent: (agent: AgentAnalysis) => void;
  onOpenApprovalModal: () => void;
}

export const AgentDebateView: React.FC<AgentDebateViewProps> = ({
  simulation,
  agents,
  debate,
  isSynthesizing,
  synthesisError,
  onRunGeminiSynthesis,
  onInspectAgent,
  onOpenApprovalModal,
}) => {
  const [selectedStage, setSelectedStage] = useState<number | 'all'>('all');
  const { commodity, scenario, statutory } = simulation;

  const visibleStages =
    selectedStage === 'all'
      ? debate.stages
      : debate.stages.filter((s) => s.stageNumber === selectedStage);

  return (
    <div className="space-y-5">
      {/* Header & Gemini Qualitative Synthesis Trigger */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">
            Multi-Agent Policy Debate Room
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1">
            Structured 7-stage deliberation on{' '}
            <strong className="text-sky-200">{commodity.commodityName}</strong> (
            {scenario.proposedTariffChangePct >= 0 ? '+' : ''}
            {scenario.proposedTariffChangePct}pp) · All five agents evaluate identical deterministic figures.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={isSynthesizing || !statutory.available}
            onClick={onRunGeminiSynthesis}
            className="px-4 py-2 rounded-xl cta-gradient disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-2 transition-all cursor-pointer"
          >
            {isSynthesizing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Synthesising via Gemini...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Run Live Gemini Qualitative Debate
              </>
            )}
          </button>
          <button
            type="button"
            disabled={!statutory.available}
            onClick={onOpenApprovalModal}
            className="px-4 py-2 rounded-xl approve-gradient disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            Human Review & Sign-Off
          </button>
        </div>
      </div>

      {/* Honest Gemini Status / Error Banner */}
      {synthesisError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-400/40 text-xs text-amber-100 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-amber-200">
              Live Gemini Synthesis Unavailable — Deterministic Debate Preserved
            </div>
            <p className="mt-0.5 text-amber-100/90">{synthesisError}</p>
          </div>
        </div>
      )}

      {debate.source === 'gemini-enriched' && (
        <div className="p-3.5 rounded-xl bg-indigo-950/60 border border-sky-400/40 text-xs text-sky-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-sky-300 shrink-0" />
            <span>
              Qualitative debate arguments enriched via <strong>{debate.modelUsed ?? 'Gemini'}</strong> — strictly constrained to deterministic simulation figures (zero invented metrics).
            </span>
          </div>
        </div>
      )}

      {/* 5 Agent Roster Quick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {agents.map((agent) => (
          <button
            key={agent.id}
            type="button"
            onClick={() => onInspectAgent(agent)}
            className="glass-panel hover:border-sky-400/50 rounded-xl p-3.5 text-left transition-all flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-display font-bold text-white">{agent.name}</span>
                <span className="text-[10px] font-mono text-sky-300">{agent.stance}</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1.5 line-clamp-2 leading-snug">
                {agent.headline}
              </p>
            </div>
            <div className="text-[10px] text-indigo-300 font-mono">{agent.statusLabel}</div>
          </button>
        ))}
      </div>

      {/* Stage Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedStage('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
            selectedStage === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-[#0b1335] text-slate-300 hover:text-white border border-indigo-400/20'
          }`}
        >
          All 7 Stages
        </button>
        {debate.stages.map((st) => (
          <button
            key={st.stageNumber}
            type="button"
            onClick={() => setSelectedStage(st.stageNumber)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              selectedStage === st.stageNumber
                ? 'bg-indigo-600 text-white'
                : 'bg-[#0b1335] text-slate-300 hover:text-white border border-indigo-400/20'
            }`}
          >
            {st.stageNumber}. {st.title}
          </button>
        ))}
      </div>

      {/* Main Split: 7-Stage Debate Timeline | Conflict Matrix + Minority Opinion + Synthesis */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-8 space-y-4">
          {visibleStages.map((stage) => (
            <article key={stage.stageNumber} className="glass-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-3 border-b border-indigo-400/15 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/25 border border-indigo-400/40 text-xs font-mono font-bold text-sky-200 flex items-center justify-center shrink-0">
                    {stage.stageNumber}
                  </span>
                  <div>
                    <h2 className="text-sm font-display font-bold text-white">{stage.title}</h2>
                    <p className="text-[11px] text-slate-400">{stage.summary}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {stage.entries.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                      entry.conflictFlag
                        ? 'bg-amber-950/20 border-amber-400/30'
                        : 'bg-[#0a1230] border-indigo-400/20'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="font-semibold text-sky-200 flex items-center gap-1.5">
                        {entry.conflictFlag && (
                          <MessageSquareWarning className="w-3.5 h-3.5 text-amber-300" />
                        )}
                        {entry.speaker}
                      </span>
                      {entry.evidenceRef && (
                        <span className="font-mono text-[10.5px] text-slate-400">
                          Ref: {entry.evidenceRef}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-200">{entry.statement}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Right Column: Conflict Matrix, Minority Opinion & Synthesis Report */}
        <div className="xl:col-span-4 space-y-4">
          {/* Preserved Minority Opinion */}
          <section className="rounded-2xl p-5 bg-gradient-to-b from-amber-950/35 to-[#0c1333] border border-amber-400/35 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-display font-bold text-amber-200">
              <Lightbulb className="w-4 h-4 text-amber-300" />
              Preserved Minority Opinion
            </div>
            <div className="text-xs font-semibold text-white">
              {debate.minorityOpinion.agentName} — Dissenting View
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">
              {debate.minorityOpinion.proposedAlternative}
            </p>
            <p className="text-[11.5px] text-slate-300 leading-relaxed">
              {debate.minorityOpinion.reasoning}
            </p>
            <div className="pt-2 border-t border-amber-400/20 text-[11px] text-amber-200/90">
              <strong>Risk if ignored:</strong> {debate.minorityOpinion.riskIfIgnored}
            </div>
          </section>

          {/* Identified Conflicts */}
          <section className="glass-panel rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-display font-bold text-white">
              Identified Policy Conflicts
            </h2>
            <div className="space-y-3">
              {debate.conflicts.map((conflict, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0a1230] border border-indigo-400/20 space-y-1 text-xs"
                >
                  <div className="font-semibold text-sky-200">{conflict.between}</div>
                  <div className="text-slate-200 font-medium">{conflict.issue}</div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{conflict.tradeOff}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Final Synthesis Report */}
          <section className="glass-panel-highlight rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-display font-bold text-white">
              Orchestrator Synthesis Report
            </h2>
            <p className="text-xs text-slate-200 leading-relaxed">
              {debate.finalSynthesis.summary}
            </p>
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-sky-200">Conditions for Success</div>
              {debate.finalSynthesis.conditionsForSuccess.map((cond, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11.5px] text-slate-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{cond}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
