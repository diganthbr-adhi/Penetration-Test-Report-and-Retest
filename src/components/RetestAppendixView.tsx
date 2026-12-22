import { FormEvent, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardCheck, XCircle, HelpCircle } from 'lucide-react';
import { Finding, RetestAttempt } from '../types/report';
import { sanitizeText } from '../lib/sanitize';
import { SeverityLabel, StatusLabel } from './SeverityText';

interface RetestAppendixViewProps {
  findings: Finding[];
  defaultAssessor: string;
  retestWindow: string;
  sanitizedMode: boolean;
  onAddRetestAttempt: (findingId: string, attempt: RetestAttempt) => void;
}

export function RetestAppendixView({
  findings,
  defaultAssessor,
  retestWindow,
  sanitizedMode,
  onAddRetestAttempt,
}: RetestAppendixViewProps) {
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Closed'>('All');
  const [activeFormId, setActiveFormId] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<RetestAttempt['outcome']>('Passed');
  const [assessor, setAssessor] = useState(defaultAssessor);
  const [environment, setEnvironment] = useState('portal.lab.example (Build v3.8.2)');
  const [method, setMethod] = useState('');
  const [evidenceSnippet, setEvidenceSnippet] = useState('');
  const [notes, setNotes] = useState('');

  const s = (val: string) => sanitizeText(val, sanitizedMode);

  const visibleFindings = useMemo(() => {
    const sorted = [...findings].sort((a, b) => b.cvssScore - a.cvssScore);
    if (filter === 'Pending') {
      return sorted.filter((f) => f.status === 'Pending Retest' || f.status === 'In Remediation' || f.status === 'Open');
    }
    if (filter === 'Closed') {
      return sorted.filter((f) => f.status === 'Verified Closed');
    }
    return sorted;
  }, [findings, filter]);

  const verifiedCount = findings.filter((f) => f.status === 'Verified Closed').length;
  const totalAttempts = findings.reduce((acc, f) => acc + f.retestHistory.length, 0);
  const highRiskPending = findings.filter(
    (f) =>
      (f.severity === 'Critical' || f.severity === 'High') &&
      f.status !== 'Verified Closed' &&
      f.status !== 'Risk Accepted'
  ).length;
  const closurePercent = findings.length > 0 ? Math.round((verifiedCount / findings.length) * 100) : 0;

  const openRetestForm = (finding: Finding) => {
    setActiveFormId(finding.id);
    setOutcome('Passed');
    setAssessor(defaultAssessor);
    setEnvironment(`${finding.affectedAsset} (Verified Build)`);
    setMethod(`Replayed original verification test for ${finding.id} and boundary bypass variants.`);
    setEvidenceSnippet(`${finding.endpoint}\n-> HTTP/1.1 403 Forbidden (remediated behavior confirmed)`);
    setNotes('Patch verified with zero regressions observed in authorized lab.');
  };

  const handleSubmit = (e: FormEvent, finding: Finding) => {
    e.preventDefault();
    if (!method.trim() || !evidenceSnippet.trim()) return;

    const attempt: RetestAttempt = {
      id: `RT-${finding.id.replace('LAB-', '')}-${Date.now().toString().slice(-3)}`,
      date: new Date().toISOString().slice(0, 10),
      assessor: assessor.trim() || defaultAssessor,
      environment: environment.trim() || finding.affectedAsset,
      outcome,
      method: method.trim(),
      evidenceSnippet: evidenceSnippet.trim(),
      notes: notes.trim() || 'Recorded via retest appendix.',
    };

    onAddRetestAttempt(finding.id, attempt);
    setActiveFormId(null);
  };

  const outcomeIcon = (val: RetestAttempt['outcome']) => {
    if (val === 'Passed') {
      return <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" aria-hidden="true" />;
    }
    if (val === 'Failed') {
      return <XCircle className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />;
    }
    return <HelpCircle className="w-4 h-4 text-[#92400E] shrink-0" aria-hidden="true" />;
  };

  return (
    <div className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#475569] tabular-nums">
            Appendix A · Retest Window: {retestWindow} · {totalAttempts} verification logs
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F172A]">
            Appendix A. Retest &amp; Closure Verification
          </h1>
          <p className="text-[15px] text-[#475569] max-w-[68ch]">
            Independent evidence-based closure log confirming whether remediated controls resist original proof requests and adjacent bypass techniques.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-md no-print">
          {(
            [
              { key: 'All', label: 'All Records' },
              { key: 'Pending', label: 'Needs Retest' },
              { key: 'Closed', label: 'Verified Closed' },
            ] as const
          ).map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                filter === key ? 'bg-white text-[#0F172A] shadow-xs' : 'text-[#475569]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {/* Clean Progress Bar Summary */}
      <section className="bg-white border border-[#E2E8F0] rounded-lg p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center print-flat">
        <div className="md:col-span-5 space-y-2">
          <p className="text-xs font-semibold text-[#475569]">Overall Evidence-Based Closure Rate</p>
          <div className="flex items-baseline gap-3">
            <span className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums">
              {closurePercent}%
            </span>
            <span className="text-sm text-[#475569] tabular-nums">
              {verifiedCount} of {findings.length} findings verified closed
            </span>
          </div>
          <div className="h-2 bg-[#E2E8F0] rounded-sm overflow-hidden">
            <div
              className="h-full bg-[#166534] transition-opacity"
              style={{ width: `${closurePercent}%` }}
              aria-hidden="true"
            />
          </div>
        </div>
        <div className="md:col-span-7 md:border-l md:border-[#E2E8F0] md:pl-6 grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#64748B]">Critical/High Open</p>
            <p className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
              {highRiskPending}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Retest Executions</p>
            <p className="font-mono text-xl font-semibold text-[#0F172A] tabular-nums mt-1">
              {totalAttempts}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#64748B]">Closure Policy</p>
            <p className="text-xs font-medium text-[#0F172A] mt-2 leading-snug">
              Passed evidence logs auto-close finding
            </p>
          </div>
        </div>
      </section>

      {/* Per-finding retest ledger */}
      <div className="space-y-6">
        {visibleFindings.map((finding) => {
          const isFormOpen = activeFormId === finding.id;
          return (
            <article
              key={finding.id}
              id={`retest-${finding.id}`}
              className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden print-avoid-break print-flat"
            >
              <div className="p-6 border-b border-[#E2E8F0] flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#475569]">
                    <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                      {finding.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <SeverityLabel severity={finding.severity} score={finding.cvssScore} />
                    <span aria-hidden="true">·</span>
                    <StatusLabel status={finding.status} />
                    {finding.closedDate && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-xs text-[#166534] tabular-nums">
                          Closed {finding.closedDate}
                        </span>
                      </>
                    )}
                  </div>
                  <h2 className="font-serif text-xl font-medium text-[#0F172A]">
                    {s(finding.title)}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => (isFormOpen ? setActiveFormId(null) : openRetestForm(finding))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors whitespace-nowrap no-print"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isFormOpen ? 'Cancel Entry' : 'Record Retest Verification'}</span>
                </button>
              </div>

              {/* Interactive Retest Entry Form */}
              {isFormOpen && (
                <form
                  onSubmit={(e) => handleSubmit(e, finding)}
                  className="p-6 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-4 text-sm no-print"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-[#334155]">Verification Outcome</span>
                      <select
                        value={outcome}
                        onChange={(e) => setOutcome(e.target.value as RetestAttempt['outcome'])}
                        className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                      >
                        <option value="Passed">Passed — Close Finding</option>
                        <option value="Failed">Failed — Return to Remediation</option>
                        <option value="Inconclusive">Inconclusive — Keep Pending Retest</option>
                      </select>
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-[#334155]">Verifying Assessor</span>
                      <input
                        type="text"
                        required
                        value={assessor}
                        onChange={(e) => setAssessor(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                      />
                    </label>

                    <label className="space-y-1 block">
                      <span className="text-xs font-semibold text-[#334155]">Tested Build / Host</span>
                      <input
                        type="text"
                        required
                        value={environment}
                        onChange={(e) => setEnvironment(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                      />
                    </label>
                  </div>

                  <label className="space-y-1 block">
                    <span className="text-xs font-semibold text-[#334155]">Retest Method *</span>
                    <input
                      type="text"
                      required
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-xs font-semibold text-[#334155]">
                      Sanitized Verification Transcript *
                    </span>
                    <textarea
                      required
                      rows={3}
                      value={evidenceSnippet}
                      onChange={(e) => setEvidenceSnippet(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md font-mono text-xs text-[#0F172A]"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-xs font-semibold text-[#334155]">Assessor Notes</span>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                    />
                  </label>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveFormId(null)}
                      className="px-4 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-medium text-white bg-[#166534] rounded-md hover:bg-[#14532D]"
                    >
                      Save Retest Evidence
                    </button>
                  </div>
                </form>
              )}

              {/* Retest History List */}
              <div className="p-6">
                {finding.retestHistory.length === 0 ? (
                  <p className="text-sm text-[#64748B] italic">
                    No independent retest attempt recorded yet for {finding.id}.
                  </p>
                ) : (
                  <div className="space-y-5">
                    {finding.retestHistory.map((attempt) => (
                      <div
                        key={attempt.id}
                        className="space-y-3 pb-5 border-b border-[#F1F5F9] last:pb-0 last:border-b-0"
                      >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F172A]">
                            {outcomeIcon(attempt.outcome)}
                            <span>{attempt.outcome}</span>
                          </span>
                          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                          <span className="font-mono text-[#475569] tabular-nums">{attempt.date}</span>
                          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                          <span className="text-[#475569]">Assessor: {attempt.assessor}</span>
                          <span aria-hidden="true" className="text-[#94A3B8]">·</span>
                          <span className="font-mono text-[#64748B]">{s(attempt.environment)}</span>
                        </div>

                        <p className="text-sm text-[#334155] leading-relaxed">
                          <span className="font-semibold text-[#0F172A]">Method:</span>{' '}
                          {s(attempt.method)}
                        </p>

                        <pre className="p-3.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md font-mono text-xs text-[#0F172A] leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
                          {s(attempt.evidenceSnippet)}
                        </pre>

                        <p className="text-xs text-[#475569] leading-relaxed">
                          <span className="font-semibold text-[#0F172A]">Notes:</span>{' '}
                          {s(attempt.notes)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
