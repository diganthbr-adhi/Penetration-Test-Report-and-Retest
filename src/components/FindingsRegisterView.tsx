import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import {
  ActiveSection,
  CvssVector,
  Finding,
  FindingStatus,
  Severity,
} from '../types/report';
import { calculateCvssBaseScore, formatCvssVector, severityFromScore } from '../lib/cvss';
import { sanitizeText } from '../lib/sanitize';
import { SeverityLabel, StatusLabel } from './SeverityText';

interface FindingsRegisterViewProps {
  findings: Finding[];
  sanitizedMode: boolean;
  initialSeverityFilter: Severity | 'All';
  selectedFindingId: string | null;
  onSelectFinding: (id: string | null) => void;
  onUpdateFinding: (updated: Finding) => void;
  onDeleteFinding: (id: string) => void;
  onOpenNewModal: () => void;
  onJumpToSection: (section: ActiveSection, findingId: string) => void;
}

const ALL_STATUSES: FindingStatus[] = [
  'Open',
  'In Remediation',
  'Pending Retest',
  'Verified Closed',
  'Risk Accepted',
];

const SEVERITY_FILTERS: Array<Severity | 'All'> = ['All', 'Critical', 'High', 'Medium', 'Low'];

export function FindingsRegisterView({
  findings,
  sanitizedMode,
  initialSeverityFilter,
  selectedFindingId,
  onSelectFinding,
  onUpdateFinding,
  onDeleteFinding,
  onOpenNewModal,
  onJumpToSection,
}: FindingsRegisterViewProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>(initialSeverityFilter);
  const [statusFilter, setStatusFilter] = useState<FindingStatus | 'All'>('All');
  const [sortBy, setSortBy] = useState<'score' | 'id' | 'status'>('score');
  const [sortAsc, setSortAsc] = useState(false);
  const [showCvssEditor, setShowCvssEditor] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const s = (val: string) => sanitizeText(val, sanitizedMode);

  // Sync external severity filter when navigating from summary chart
  useEffect(() => {
    setSeverityFilter(initialSeverityFilter);
  }, [initialSeverityFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return findings
      .filter((f) => (severityFilter === 'All' ? true : f.severity === severityFilter))
      .filter((f) => (statusFilter === 'All' ? true : f.status === statusFilter))
      .filter((f) => {
        if (!q) return true;
        return (
          f.id.toLowerCase().includes(q) ||
          f.title.toLowerCase().includes(q) ||
          f.affectedAsset.toLowerCase().includes(q) ||
          f.category.toLowerCase().includes(q) ||
          f.reference.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        let cmp = 0;
        if (sortBy === 'score') cmp = a.cvssScore - b.cvssScore;
        else if (sortBy === 'id') cmp = a.id.localeCompare(b.id);
        else cmp = a.status.localeCompare(b.status);
        return sortAsc ? cmp : -cmp;
      });
  }, [findings, search, severityFilter, statusFilter, sortBy, sortAsc]);

  const selectedFinding = useMemo(
    () => findings.find((f) => f.id === selectedFindingId) ?? null,
    [findings, selectedFindingId]
  );

  const handleSort = (column: 'score' | 'id' | 'status') => {
    if (sortBy === column) setSortAsc((prev) => !prev);
    else {
      setSortBy(column);
      setSortAsc(column === 'id');
    }
  };

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleCvssMetricChange = <K extends keyof CvssVector>(
    finding: Finding,
    metric: K,
    value: CvssVector[K]
  ) => {
    const nextVector: CvssVector = { ...finding.cvssVector, [metric]: value };
    const nextScore = calculateCvssBaseScore(nextVector);
    const nextSeverity = severityFromScore(nextScore);
    onUpdateFinding({
      ...finding,
      cvssVector: nextVector,
      cvssScore: nextScore,
      severity: nextSeverity,
    });
  };

  if (selectedFinding) {
    const currentIndex = findings.findIndex((f) => f.id === selectedFinding.id);
    const prevFinding = currentIndex > 0 ? findings[currentIndex - 1] : null;
    const nextFinding = currentIndex < findings.length - 1 ? findings[currentIndex + 1] : null;

    return (
      <div className="space-y-8">
        {/* Top detail navigation bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4 no-print">
          <button
            type="button"
            onClick={() => {
              setShowCvssEditor(false);
              onSelectFinding(null);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Back to Findings Register</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={!prevFinding}
              onClick={() => prevFinding && onSelectFinding(prevFinding.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{prevFinding ? prevFinding.id : 'Prev'}</span>
            </button>
            <button
              type="button"
              disabled={!nextFinding}
              onClick={() => nextFinding && onSelectFinding(nextFinding.id)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>{nextFinding ? nextFinding.id : 'Next'}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Finding Header */}
        <header className="space-y-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
            <span className="font-mono font-semibold text-[#0F172A] tabular-nums">{selectedFinding.id}</span>
            <span aria-hidden="true">·</span>
            <SeverityLabel severity={selectedFinding.severity} score={selectedFinding.cvssScore} />
            <span aria-hidden="true">·</span>
            <StatusLabel status={selectedFinding.status} />
            <span aria-hidden="true">·</span>
            <span>{selectedFinding.reference}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F172A] leading-tight">
            {s(selectedFinding.title)}
          </h1>

          <div className="flex flex-wrap items-center gap-3 pt-1 no-print">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#475569]">
              <span>Status:</span>
              <select
                value={selectedFinding.status}
                onChange={(e) => {
                  const nextStatus = e.target.value as FindingStatus;
                  onUpdateFinding({
                    ...selectedFinding,
                    status: nextStatus,
                    closedDate:
                      nextStatus === 'Verified Closed'
                        ? new Date().toISOString().slice(0, 10)
                        : selectedFinding.closedDate,
                  });
                }}
                className="px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setShowCvssEditor((v) => !v)}
              className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              {showCvssEditor ? 'Hide CVSS Calculator' : 'Adjust CVSS v3.1 Vector'}
            </button>

            <button
              type="button"
              onClick={() => onJumpToSection('remediation', selectedFinding.id)}
              className="px-3 py-1.5 text-xs font-medium text-[#1E3A8A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
            >
              View Patch Diff
            </button>

            <button
              type="button"
              onClick={() => onJumpToSection('retest', selectedFinding.id)}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors whitespace-nowrap"
            >
              Retest &amp; Closure Log
            </button>

            <button
              type="button"
              onClick={() => {
                onDeleteFinding(selectedFinding.id);
                onSelectFinding(null);
              }}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#991B1B] bg-white border border-[#FECACA] rounded-md hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Remove</span>
            </button>
          </div>
        </header>

        {/* Live CVSS Calculator Panel */}
        {showCvssEditor && (
          <section className="bg-white border border-[#CBD5E1] rounded-lg p-6 space-y-4 no-print">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[#E2E8F0]">
              <div>
                <h2 className="font-serif text-lg font-medium text-[#0F172A]">
                  Interactive CVSS v3.1 Base Score Calculator
                </h2>
                <p className="font-mono text-xs text-[#475569] mt-0.5 tabular-nums">
                  {formatCvssVector(selectedFinding.cvssVector)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#64748B]">Computed Base Score</p>
                <p className="font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
                  {selectedFinding.cvssScore.toFixed(1)} · {selectedFinding.severity}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              {(
                [
                  { key: 'av', label: 'Attack Vector', options: [['N', 'Network'], ['A', 'Adjacent'], ['L', 'Local'], ['P', 'Physical']] },
                  { key: 'ac', label: 'Attack Complexity', options: [['L', 'Low'], ['H', 'High']] },
                  { key: 'pr', label: 'Privileges Required', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'ui', label: 'User Interaction', options: [['N', 'None'], ['R', 'Required']] },
                  { key: 's', label: 'Scope', options: [['U', 'Unchanged'], ['C', 'Changed']] },
                  { key: 'c', label: 'Confidentiality', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'i', label: 'Integrity', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'a', label: 'Availability', options: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                ] as const
              ).map(({ key, label, options }) => (
                <label key={key} className="space-y-1 block">
                  <span className="font-semibold text-[#334155] block">{label}</span>
                  <select
                    value={selectedFinding.cvssVector[key]}
                    onChange={(e) =>
                      handleCvssMetricChange(
                        selectedFinding,
                        key,
                        e.target.value as CvssVector[typeof key]
                      )
                    }
                    className="w-full px-2.5 py-2 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
                  >
                    {options.map(([val, text]) => (
                      <option key={val} value={val}>
                        {text} ({val})
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </section>
        )}

        {/* Main 2-column reading dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-8 space-y-8">
            <section className="space-y-2.5">
              <h2 className="font-serif text-xl font-medium text-[#0F172A]">Summary</h2>
              <p className="text-[15px] text-[#334155] leading-relaxed max-w-[68ch]">
                {s(selectedFinding.summary)}
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-xl font-medium text-[#0F172A]">Technical Analysis</h2>
              <p className="text-[15px] text-[#334155] leading-relaxed max-w-[68ch]">
                {s(selectedFinding.technicalDetails)}
              </p>
            </section>

            <section className="space-y-2.5">
              <h2 className="font-serif text-xl font-medium text-[#0F172A]">Business &amp; Security Impact</h2>
              <p className="text-[15px] text-[#334155] leading-relaxed max-w-[68ch]">
                {s(selectedFinding.impactDescription)}
              </p>
            </section>

            {/* Safe Sanitized Evidence Blocks */}
            <section className="space-y-4 pt-4 border-t border-[#E2E8F0] print-avoid-break">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-medium text-[#0F172A]">
                  Sanitized Proof-of-Concept Evidence
                </h2>
                <span className="text-xs text-[#64748B]">
                  {sanitizedMode ? 'Redaction Active' : 'Synthetic Lab Values'}
                </span>
              </div>

              <div className="space-y-3">
                <div className="bg-[#0F172A] text-[#E2E8F0] rounded-lg overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs text-[#94A3B8]">
                    <span>Request Excerpt</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('req', s(selectedFinding.safeEvidenceRequest))
                      }
                      className="inline-flex items-center gap-1 hover:text-white transition-colors no-print"
                    >
                      {copiedKey === 'req' ? (
                        <Check className="w-3.5 h-3.5 text-[#86EFAC]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedKey === 'req' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
                    {s(selectedFinding.safeEvidenceRequest)}
                  </pre>
                </div>

                <div className="bg-[#F8FAFC] border border-[#CBD5E1] text-[#0F172A] rounded-lg overflow-hidden print-flat">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-[#E2E8F0] text-xs text-[#475569]">
                    <span>Observed Response Excerpt</span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy('res', s(selectedFinding.safeEvidenceResponse))
                      }
                      className="inline-flex items-center gap-1 hover:text-[#0F172A] transition-colors no-print"
                    >
                      {copiedKey === 'res' ? (
                        <Check className="w-3.5 h-3.5 text-[#166534]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{copiedKey === 'res' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap break-words">
                    {s(selectedFinding.safeEvidenceResponse)}
                  </pre>
                </div>

                <p className="text-xs italic text-[#64748B]">
                  Sanitization note: {s(selectedFinding.sanitizationNote)}
                </p>
              </div>
            </section>
          </div>

          {/* Right Metadata Rail */}
          <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-4 print-flat">
            <h3 className="font-serif text-lg font-medium text-[#0F172A] pb-3 border-b border-[#E2E8F0]">
              Finding Attributes
            </h3>
            <dl className="divide-y divide-[#F1F5F9] text-sm">
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Affected Asset</dt>
                <dd className="text-[#0F172A] font-medium mt-0.5">{s(selectedFinding.affectedAsset)}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Endpoint / Component</dt>
                <dd className="font-mono text-xs text-[#334155] mt-0.5 break-all">
                  {s(selectedFinding.endpoint)}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">CVSS v3.1 Vector</dt>
                <dd className="font-mono text-xs text-[#334155] mt-0.5 break-all tabular-nums">
                  {formatCvssVector(selectedFinding.cvssVector)}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Category</dt>
                <dd className="text-[#0F172A] mt-0.5">{selectedFinding.category}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Likelihood / Impact</dt>
                <dd className="text-[#0F172A] mt-0.5">
                  {selectedFinding.likelihood} likelihood · {selectedFinding.businessImpact} impact
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Remediation Owner</dt>
                <dd className="text-[#0F172A] mt-0.5">{selectedFinding.owner}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Timeline</dt>
                <dd className="text-[#0F172A] text-xs mt-0.5 tabular-nums space-y-0.5">
                  <div>Discovered: {selectedFinding.discoveredDate}</div>
                  <div>Target SLA: {selectedFinding.targetClosureDate}</div>
                  {selectedFinding.closedDate && (
                    <div className="text-[#166534] font-semibold">
                      Verified Closed: {selectedFinding.closedDate}
                    </div>
                  )}
                </dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
        <div className="space-y-2">
          <p className="text-xs font-medium text-[#475569] tabular-nums">
            Section 03 · {findings.length} Confirmed Findings · CVSS v3.1 Scored
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F172A]">
            03. Findings Register
          </h1>
          <p className="text-[15px] text-[#475569] max-w-[65ch]">
            Select any row to review sanitized request/response evidence, adjust CVSS scoring vectors, or update remediation lifecycle status.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors whitespace-nowrap shrink-0 no-print"
        >
          <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Add Finding</span>
        </button>
      </header>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-md">
          {SEVERITY_FILTERS.map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                severityFilter === sev
                  ? 'bg-white text-[#0F172A] shadow-xs'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, title, asset..."
              className="w-full pl-9 pr-3 py-2 text-xs text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as FindingStatus | 'All')}
            className="px-3 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
          >
            <option value="All">All Statuses</option>
            {ALL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Dense Findings Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto print-flat">
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="font-serif text-lg text-[#0F172A]">No findings match the current filters</p>
            <p className="text-sm text-[#64748B]">
              Clear the search query or switch severity/status filters to inspect all records.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSeverityFilter('All');
                setStatusFilter('All');
              }}
              className="px-4 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#475569] bg-[#F8FAFC]">
                <th className="py-3 px-4 w-24">
                  <button
                    type="button"
                    onClick={() => handleSort('id')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    <span>ID</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4">Finding Title &amp; Endpoint</th>
                <th className="py-3 px-4 w-36">
                  <button
                    type="button"
                    onClick={() => handleSort('score')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    <span>Risk / CVSS</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 w-44">
                  <button
                    type="button"
                    onClick={() => handleSort('status')}
                    className="inline-flex items-center gap-1 hover:text-[#0F172A]"
                  >
                    <span>Status</span>
                    <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
                  </button>
                </th>
                <th className="py-3 px-4 w-32 text-right">Target Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {filtered.map((finding) => (
                <tr
                  key={finding.id}
                  onClick={() => onSelectFinding(finding.id)}
                  className="hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
                >
                  <td className="py-4 px-4 font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums whitespace-nowrap align-top">
                    {finding.id}
                  </td>
                  <td className="py-4 px-4 align-top">
                    <div className="font-semibold text-[#0F172A] group-hover:text-[#1E3A8A] transition-colors leading-snug">
                      {s(finding.title)}
                    </div>
                    <div className="text-xs text-[#64748B] mt-1 font-mono truncate max-w-[440px]">
                      {s(finding.affectedAsset)} · {s(finding.endpoint)}
                    </div>
                  </td>
                  <td className="py-4 px-4 align-top">
                    <SeverityLabel severity={finding.severity} score={finding.cvssScore} />
                  </td>
                  <td className="py-4 px-4 align-top">
                    <StatusLabel status={finding.status} />
                  </td>
                  <td className="py-4 px-4 text-right font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap align-top">
                    {finding.closedDate ? finding.closedDate : finding.targetClosureDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
