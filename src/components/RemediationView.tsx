import { useMemo, useState } from 'react';
import { ArrowRight, CheckSquare, Square } from 'lucide-react';
import { ActiveSection, Finding, FindingStatus } from '../types/report';
import { sanitizeText } from '../lib/sanitize';
import { SeverityLabel, StatusLabel } from './SeverityText';

interface RemediationViewProps {
  findings: Finding[];
  sanitizedMode: boolean;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (key: string) => void;
  onUpdateFinding: (updated: Finding) => void;
  onJumpToSection: (section: ActiveSection, findingId: string) => void;
}

export function RemediationView({
  findings,
  sanitizedMode,
  checkedSteps,
  onToggleStep,
  onUpdateFinding,
  onJumpToSection,
}: RemediationViewProps) {
  const [riskOnly, setRiskOnly] = useState<'All' | 'HighRisk'>('All');
  const s = (val: string) => sanitizeText(val, sanitizedMode);

  const prioritized = useMemo(() => {
    return [...findings]
      .filter((f) => (riskOnly === 'HighRisk' ? f.severity === 'Critical' || f.severity === 'High' : true))
      .sort((a, b) => b.cvssScore - a.cvssScore);
  }, [findings, riskOnly]);

  const totalSteps = prioritized.reduce((acc, f) => acc + f.remediationSteps.length, 0);
  const completedSteps = prioritized.reduce(
    (acc, f) =>
      acc +
      f.remediationSteps.filter((_, idx) => Boolean(checkedSteps[`${f.id}:${idx}`])).length,
    0
  );

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#475569] tabular-nums">
            Section 04 · Remediation Blueprints · {completedSteps}/{totalSteps} checklist actions completed
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F172A]">
            04. Remediation Plan &amp; Code Diffs
          </h1>
          <p className="text-[15px] text-[#475569] max-w-[68ch]">
            Root-cause fixes ordered by CVSS base score. Check off engineering controls as patches ship to staging, then verify closure inside the Retest Appendix.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-md no-print">
          <button
            type="button"
            onClick={() => setRiskOnly('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
              riskOnly === 'All' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
            }`}
          >
            All Findings ({findings.length})
          </button>
          <button
            type="button"
            onClick={() => setRiskOnly('HighRisk')}
            className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
              riskOnly === 'HighRisk' ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
            }`}
          >
            Critical &amp; High Only
          </button>
        </div>
      </header>

      <div className="space-y-8">
        {prioritized.map((finding) => {
          const findingDone = finding.remediationSteps.filter(
            (_, idx) => Boolean(checkedSteps[`${finding.id}:${idx}`])
          ).length;

          return (
            <article
              key={finding.id}
              id={`remediation-${finding.id}`}
              className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden print-avoid-break print-flat"
            >
              <div className="p-6 border-b border-[#E2E8F0] flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-2 max-w-[70ch]">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569]">
                    <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {finding.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <SeverityLabel severity={finding.severity} score={finding.cvssScore} />
                    <span aria-hidden="true">·</span>
                    <StatusLabel status={finding.status} />
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-[#0F172A] leading-snug">
                    {s(finding.title)}
                  </h2>
                  <p className="text-sm text-[#475569] leading-relaxed">
                    {s(finding.remediationProposal)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
                  <select
                    aria-label={`Update status for ${finding.id}`}
                    value={finding.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as FindingStatus;
                      onUpdateFinding({
                        ...finding,
                        status: nextStatus,
                        closedDate:
                          nextStatus === 'Verified Closed'
                            ? new Date().toISOString().slice(0, 10)
                            : finding.closedDate,
                      });
                    }}
                    className="px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                  >
                    <option value="Open">Open</option>
                    <option value="In Remediation">In Remediation</option>
                    <option value="Pending Retest">Pending Retest</option>
                    <option value="Verified Closed">Verified Closed</option>
                    <option value="Risk Accepted">Risk Accepted</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => onJumpToSection('retest', finding.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A8A] border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap"
                  >
                    <span>Verify Fix</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0]">
                {/* Actionable Checklist */}
                <div className="lg:col-span-5 p-6 space-y-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-xs font-semibold text-[#0F172A]">
                      Engineering Implementation Checklist
                    </h3>
                    <span className="font-mono text-xs text-[#64748B] tabular-nums">
                      {findingDone}/{finding.remediationSteps.length}
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {finding.remediationSteps.map((step, idx) => {
                      const stepKey = `${finding.id}:${idx}`;
                      const isDone = Boolean(checkedSteps[stepKey]);
                      return (
                        <li key={stepKey}>
                          <button
                            type="button"
                            onClick={() => onToggleStep(stepKey)}
                            className="w-full flex items-start gap-2.5 text-left text-sm group"
                          >
                            {isDone ? (
                              <CheckSquare
                                className="w-4 h-4 text-[#166534] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            ) : (
                              <Square
                                className="w-4 h-4 text-[#94A3B8] group-hover:text-[#1E3A8A] shrink-0 mt-0.5"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`leading-relaxed ${
                                isDone ? 'line-through text-[#64748B]' : 'text-[#334155]'
                              }`}
                            >
                              {s(step)}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="text-xs text-[#64748B] pt-2 border-t border-[#F1F5F9]">
                    Owner: <span className="font-medium text-[#334155]">{finding.owner}</span>
                  </p>
                </div>

                {/* Reference Patch Diff */}
                <div className="lg:col-span-7 bg-[#0F172A] text-[#E2E8F0] flex flex-col">
                  <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-[#94A3B8]">
                    <span className="font-mono">{finding.codeFile}</span>
                    <span>Reference Patch ({finding.codeLanguage})</span>
                  </div>
                  <div className="p-4 overflow-x-auto text-xs font-mono leading-relaxed flex-1">
                    {finding.diffLines.map((line, i) => {
                      const rowClass =
                        line.type === 'added'
                          ? 'bg-[#14532D]/45 text-[#DCFCE7]'
                          : line.type === 'removed'
                          ? 'bg-[#7F1D1D]/45 text-[#FEE2E2]'
                          : 'text-[#CBD5E1]';
                      const prefix = line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
                      return (
                        <div key={i} className={`px-2 py-0.5 whitespace-pre ${rowClass}`}>
                          <span className="inline-block w-4 select-none opacity-70">{prefix}</span>
                          {line.content}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
