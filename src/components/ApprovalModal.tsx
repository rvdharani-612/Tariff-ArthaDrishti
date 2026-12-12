import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCheck2,
  RotateCcw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { DebateSynthesis, FullEconomicSimulation } from '../engine/types';

interface ApprovalModalProps {
  open: boolean;
  simulation: FullEconomicSimulation;
  debate: DebateSynthesis;
  analystName: string;
  analystRole: string;
  onClose: () => void;
  onDecision: (
    decision: 'POLICY_APPROVED' | 'POLICY_REJECTED' | 'ANALYSIS_REQUESTED',
    rationale: string
  ) => void;
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({
  open,
  simulation,
  debate,
  analystName,
  analystRole,
  onClose,
  onDecision,
}) => {
  const [rationale, setRationale] = useState('');
  const [evidenceChecked, setEvidenceChecked] = useState(false);
  const [minorityChecked, setMinorityChecked] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  if (!open) return null;

  const { statutory, landedCost, farmer, consumer, tradeMacro, scenario, commodity } = simulation;

  const handleSubmit = (
    decision: 'POLICY_APPROVED' | 'POLICY_REJECTED' | 'ANALYSIS_REQUESTED'
  ) => {
    if (decision === 'POLICY_APPROVED' && (!evidenceChecked || !minorityChecked)) {
      setValidationError(
        'Please confirm that you have reviewed both the deterministic evidence and the preserved minority opinion before approving.'
      );
      return;
    }
    if (rationale.trim().length < 6) {
      setValidationError(
        'Please record a brief human policy rationale (at least 6 characters) for the audit trail.'
      );
      return;
    }
    setValidationError(null);
    onDecision(decision, rationale.trim());
    setRationale('');
    setEvidenceChecked(false);
    setMinorityChecked(false);
    onClose();
  };

  const handleExportReport = () => {
    const reportLines = [
      `TARIFF-ARTHADRISHTI — EXPLAINABLE POLICY BRIEF`,
      `============================================================`,
      `Generated: ${new Date().toISOString()}`,
      `Scenario ID: ${scenario.id} | Name: ${scenario.name}`,
      `Reviewing Officer: ${analystName} (${analystRole})`,
      ``,
      `1. POLICY CONFIGURATION`,
      `- Commodity: ${commodity.commodityName} (HS ${statutory.hsCode})`,
      `- Origin Country: ${scenario.originCountry}`,
      `- Verified Statutory Effective Duty: ${statutory.effectiveStatutoryPct !== null ? statutory.effectiveStatutoryPct.toFixed(2) + '%' : 'Data unavailable'}`,
      `- Proposed Effective Duty: ${statutory.proposedEffectivePct !== null ? statutory.proposedEffectivePct.toFixed(2) + '%' : 'N/A'} (Delta: ${scenario.proposedTariffChangePct >= 0 ? '+' : ''}${scenario.proposedTariffChangePct}pp)`,
      `- Assumptions: Import Qty ${scenario.importQtyMMT} MMT | CIF $${scenario.globalCifUsdPerMt}/MT | FX ₹${scenario.fxInrPerUsd}/USD | Horizon ${scenario.simulationPeriod}`,
      `- Statutory Source: ${statutory.notificationRef}`,
      ``,
      `2. DETERMINISTIC & MODELLED ECONOMIC IMPACTS`,
      `- Landed Cost (Calculated): ₹${landedCost.baselineLandedInrPerLitre.toFixed(2)}/L -> ₹${landedCost.proposedLandedInrPerLitre.toFixed(2)}/L (${landedCost.landedCostDeltaPct >= 0 ? '+' : ''}${landedCost.landedCostDeltaPct}%)`,
      `- Import Bill (Calculated): $${landedCost.baselineImportBillUsdM}M -> $${landedCost.proposedImportBillUsdM}M (${landedCost.importBillDeltaPct >= 0 ? '+' : ''}${landedCost.importBillDeltaPct}%)`,
      `- Farmer Net Income (Modelled Estimate): ${farmer.farmerIncomeDeltaPct >= 0 ? '+' : ''}${farmer.farmerIncomeDeltaPct}% | Projected Mandi ₹${farmer.projectedMandiInrPerQuintal}/qtl vs MSP ₹${farmer.mspInrPerQuintal}/qtl`,
      `- Consumer Retail Price (Modelled Estimate): ₹${consumer.baselineRetailInrPerLitre}/L -> ₹${consumer.projectedRetailInrPerLitre.toFixed(2)}/L (${consumer.retailPriceDeltaPct >= 0 ? '+' : ''}${consumer.retailPriceDeltaPct}%, CPI ${consumer.cpiContributionBps >= 0 ? '+' : ''}${consumer.cpiContributionBps} bps)`,
      `- Net Fiscal Impact (Modelled Estimate): ₹${Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr`,
      `- Self-Reliance Ratio (Modelled Estimate): ${tradeMacro.selfRelianceRatioBaselinePct}% -> ${tradeMacro.selfRelianceRatioProjectedPct}%`,
      ``,
      `3. PRESERVED MINORITY OPINION`,
      `- Dissenting Agent: ${debate.minorityOpinion.agentName}`,
      `- Proposal: ${debate.minorityOpinion.proposedAlternative}`,
      `- Reasoning: ${debate.minorityOpinion.reasoning}`,
      `- Risk if Ignored: ${debate.minorityOpinion.riskIfIgnored}`,
      ``,
      `4. HUMAN OVERSIGHT NOTICE`,
      `This brief is generated for authorised human review. No policy action is issued automatically by AI.`,
    ];

    const blob = new Blob([reportLines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Tariff-ArthaDrishti-Brief-${scenario.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl glass-panel-highlight overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-indigo-400/20 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="approval-modal-title" className="text-lg font-display font-bold text-white">
                Human-in-the-Loop Policy Authorization
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                AI agents advise only. Authorised officer review is mandatory before logging a decision.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close approval review dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Deterministic Summary */}
          <div className="p-4 rounded-xl bg-[#0a1230] border border-indigo-400/25">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="font-semibold text-white text-sm">
                {commodity.commodityName} · {scenario.originCountry}
              </span>
              <span className="font-mono text-sky-300 tabular-nums">
                Statutory {statutory.effectiveStatutoryPct?.toFixed(2) ?? 'N/A'}% → Proposed{' '}
                {statutory.proposedEffectivePct?.toFixed(2) ?? 'N/A'}%
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-2.5 rounded-lg bg-[#0f1942]">
                <div className="text-slate-400">Farmer Income</div>
                <div className="font-mono text-sm font-semibold text-emerald-300 tabular-nums mt-0.5">
                  {farmer.farmerIncomeDeltaPct >= 0 ? '+' : ''}
                  {farmer.farmerIncomeDeltaPct.toFixed(1)}%
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0f1942]">
                <div className="text-slate-400">Consumer Price</div>
                <div className="font-mono text-sm font-semibold text-amber-300 tabular-nums mt-0.5">
                  {consumer.retailPriceDeltaPct >= 0 ? '+' : ''}
                  {consumer.retailPriceDeltaPct.toFixed(1)}%
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0f1942]">
                <div className="text-slate-400">Import Bill</div>
                <div className="font-mono text-sm font-semibold text-sky-300 tabular-nums mt-0.5">
                  {landedCost.importBillDeltaPct >= 0 ? '+' : ''}
                  {landedCost.importBillDeltaPct.toFixed(1)}%
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0f1942]">
                <div className="text-slate-400">Net Fiscal</div>
                <div className="font-mono text-sm font-semibold text-violet-300 tabular-nums mt-0.5">
                  ₹{Math.round(tradeMacro.netFiscalImpactInrCr).toLocaleString('en-IN')} Cr
                </div>
              </div>
            </div>
          </div>

          {/* Minority Opinion Preservation Check */}
          <div className="p-4 rounded-xl bg-amber-950/25 border border-amber-400/30">
            <div className="flex items-center gap-2 font-semibold text-amber-200 mb-1">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Preserved Minority Opinion — {debate.minorityOpinion.agentName}
            </div>
            <p className="text-slate-200 leading-relaxed">
              {debate.minorityOpinion.proposedAlternative}. {debate.minorityOpinion.reasoning}
            </p>
            <p className="text-amber-200/80 mt-1.5">
              Risk if ignored: {debate.minorityOpinion.riskIfIgnored}
            </p>
          </div>

          {/* Sign-off Checkboxes */}
          <div className="space-y-2.5">
            <label className="flex items-start gap-2.5 cursor-pointer text-slate-200">
              <input
                type="checkbox"
                checked={evidenceChecked}
                onChange={(e) => setEvidenceChecked(e.target.checked)}
                className="mt-0.5 rounded border-indigo-400/40 bg-[#0b1332] text-emerald-500 focus:ring-sky-400"
              />
              <span>
                I have inspected the deterministic calculation basis ({statutory.notificationRef}) and acknowledge modelled elasticity assumptions.
              </span>
            </label>
            <label className="flex items-start gap-2.5 cursor-pointer text-slate-200">
              <input
                type="checkbox"
                checked={minorityChecked}
                onChange={(e) => setMinorityChecked(e.target.checked)}
                className="mt-0.5 rounded border-indigo-400/40 bg-[#0b1332] text-emerald-500 focus:ring-sky-400"
              />
              <span>
                I have reviewed the preserved minority opinion from {debate.minorityOpinion.agentName} and weighed the stated trade-offs.
              </span>
            </label>
          </div>

          {/* Analyst Rationale */}
          <div>
            <label htmlFor="approval-rationale" className="block text-slate-200 font-medium mb-1.5">
              Authorising Officer Rationale ({analystName} · {analystRole})
            </label>
            <textarea
              id="approval-rationale"
              rows={3}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="Document policy justification, monitoring trigger, or reason for rejection / further study..."
              className="w-full rounded-xl bg-[#0a1230] border border-indigo-400/30 px-3.5 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
            />
          </div>

          {validationError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-rose-950/50 border border-rose-400/40 text-rose-200 text-xs"
            >
              {validationError}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-indigo-400/20 bg-[#070c22] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleExportReport}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-xs font-medium text-sky-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export Policy Brief
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleSubmit('ANALYSIS_REQUESTED')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600/50 text-xs font-medium text-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Request Further Analysis
            </button>
            <button
              type="button"
              onClick={() => handleSubmit('POLICY_REJECTED')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-rose-600/25 hover:bg-rose-600/40 border border-rose-400/40 text-xs font-medium text-rose-200 transition-colors"
            >
              <XCircle className="w-3.5 h-3.5" />
              Reject Proposal
            </button>
            <button
              type="button"
              disabled={!statutory.available}
              onClick={() => handleSubmit('POLICY_APPROVED')}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg approve-gradient disabled:opacity-40 text-xs font-semibold text-white transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Approve & Log Decision
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ExplainableReportButton: React.FC<{
  onClick: () => void;
}> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-xs font-medium text-sky-200 transition-colors whitespace-nowrap"
  >
    <FileCheck2 className="w-3.5 h-3.5" />
    Policy Brief
  </button>
);
