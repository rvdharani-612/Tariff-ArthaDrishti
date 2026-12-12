import React from 'react';
import { AlertTriangle, CheckCircle2, FileText, ShieldAlert, X } from 'lucide-react';
import { AgentAnalysis } from '../engine/types';

interface AgentDetailModalProps {
  agent: AgentAnalysis | null;
  onClose: () => void;
  onOpenDebate: () => void;
}

const ACCENT_MAP: Record<AgentAnalysis['accentColor'], string> = {
  emerald: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10',
  rose: 'text-rose-300 border-rose-400/35 bg-rose-500/10',
  sky: 'text-sky-300 border-sky-400/35 bg-sky-500/10',
  amber: 'text-amber-300 border-amber-400/35 bg-amber-500/10',
  violet: 'text-violet-300 border-violet-400/35 bg-violet-500/10',
};

export const AgentDetailModal: React.FC<AgentDetailModalProps> = ({
  agent,
  onClose,
  onOpenDebate,
}) => {
  if (!agent) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="agent-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl glass-panel-highlight overflow-hidden max-h-[88vh] flex flex-col">
        <div className="px-6 py-4 border-b border-indigo-400/20 flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 id="agent-modal-title" className="text-lg font-display font-bold text-white">
                {agent.name}
              </h2>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-medium text-sky-300">{agent.stance}</span>
            </div>
            <p className="text-xs text-slate-300 mt-1">{agent.objective}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close agent analysis modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm">
          <div className={`p-3.5 rounded-xl border ${ACCENT_MAP[agent.accentColor]}`}>
            <div className="text-xs font-medium opacity-90 mb-1">Primary Assessment</div>
            <p className="text-sm text-white leading-relaxed">{agent.headline}</p>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-slate-300 mb-2.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-300" />
              Supporting Deterministic Evidence
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {agent.supportingEvidence.map((ev, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-[#0a1130] border border-indigo-400/20"
                >
                  <div className="text-[11px] text-slate-400">{ev.label}</div>
                  <div className="text-base font-mono font-semibold text-white tabular-nums mt-0.5">
                    {ev.value}
                  </div>
                  <div className="text-[10px] text-sky-300/80 mt-1">{ev.source}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Key Findings
              </h3>
              <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                {agent.keyFindings.map((finding, idx) => (
                  <li key={idx} className="pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-sky-400">
                    {finding}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                Risks Identified
              </h3>
              <ul className="space-y-2 text-xs text-slate-200 leading-relaxed">
                {agent.risksIdentified.map((risk, idx) => (
                  <li key={idx} className="pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-amber-400">
                    {risk}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-indigo-950/50 border border-indigo-400/25">
            <div className="text-xs font-semibold text-sky-200 mb-1">Agent Recommendation</div>
            <p className="text-xs text-slate-100 leading-relaxed">{agent.recommendation}</p>
            <div className="mt-3 pt-2.5 border-t border-indigo-400/15 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 text-slate-300">
                <ShieldAlert className="w-3.5 h-3.5 text-violet-300" />
                Confidence: {agent.confidenceLevel}
              </span>
              <span>Limitations: {agent.limitations}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-indigo-400/20 flex items-center justify-end gap-3 bg-[#080d25]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDebate();
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-white cta-gradient transition-all"
          >
            Inspect in Debate Room
          </button>
        </div>
      </div>
    </div>
  );
};
