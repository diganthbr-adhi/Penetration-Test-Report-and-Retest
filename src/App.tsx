/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { INITIAL_REPORT_STATE } from './data/initialReport';
import { countRedactionMatches } from './lib/sanitize';
import {
  ActiveSection,
  Finding,
  ReportState,
  RetestAttempt,
  Severity,
} from './types/report';
import { ExecutiveSummaryView } from './components/ExecutiveSummaryView';
import { MethodologyView } from './components/MethodologyView';
import { FindingsRegisterView } from './components/FindingsRegisterView';
import { RemediationView } from './components/RemediationView';
import { RetestAppendixView } from './components/RetestAppendixView';
import { NewFindingModal } from './components/NewFindingModal';
import { ExportModal } from './components/ExportModal';

const STORAGE_KEY = 'meridian_pentest_report_v1';
const CHECKLIST_KEY = 'meridian_remediation_checks_v1';

const NAV_ITEMS: Array<{ id: ActiveSection; label: string }> = [
  { id: 'summary', label: 'Summary' },
  { id: 'methodology', label: 'Methodology' },
  { id: 'findings', label: 'Findings' },
  { id: 'remediation', label: 'Remediation' },
  { id: 'retest', label: 'Retest' },
];

function loadInitialReport(): ReportState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_REPORT_STATE;
    const parsed = JSON.parse(raw) as ReportState;
    if (parsed && parsed.metadata && Array.isArray(parsed.findings)) {
      return parsed;
    }
  } catch {
    // Fallback to initial authorized lab dataset
  }
  return INITIAL_REPORT_STATE;
}

function loadInitialChecklist(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(CHECKLIST_KEY);
    if (!raw) {
      // Pre-mark checklist steps for Verified Closed findings
      const defaults: Record<string, boolean> = {};
      for (const f of INITIAL_REPORT_STATE.findings) {
        if (f.status === 'Verified Closed') {
          f.remediationSteps.forEach((_, idx) => {
            defaults[`${f.id}:${idx}`] = true;
          });
        }
      }
      return defaults;
    }
    return JSON.parse(raw) as Record<string, boolean>;
  } catch {
    return {};
  }
}

export default function App() {
  const [report, setReport] = useState<ReportState>(loadInitialReport);
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>(loadInitialChecklist);
  const [activeSection, setActiveSection] = useState<ActiveSection>('summary');
  const [severityFilter, setSeverityFilter] = useState<Severity | 'All'>('All');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [sanitizedMode, setSanitizedMode] = useState(true);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [resetNotice, setResetNotice] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(report));
    } catch {
      // Storage quota or privacy mode fallback
    }
  }, [report]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checkedSteps));
    } catch {
      // Storage quota or privacy mode fallback
    }
  }, [checkedSteps]);

  const redactionCount = useMemo(() => {
    const corpus: string[] = [];
    report.scope.forEach((s) => corpus.push(s.hostname, s.ipRange));
    report.findings.forEach((f) => {
      corpus.push(
        f.endpoint,
        f.safeEvidenceRequest,
        f.safeEvidenceResponse,
        ...f.retestHistory.map((r) => `${r.environment} ${r.evidenceSnippet}`)
      );
    });
    return countRedactionMatches(corpus);
  }, [report]);

  const nextFindingId = useMemo(() => {
    const nums = report.findings
      .map((f) => Number(f.id.replace(/\D/g, '')))
      .filter((n) => Number.isFinite(n));
    const max = nums.length > 0 ? Math.max(...nums) : 0;
    return `LAB-${String(max + 1).padStart(2, '0')}`;
  }, [report.findings]);

  const handleNavigate = (section: ActiveSection, filter?: Severity | 'All') => {
    setActiveSection(section);
    if (section === 'findings') {
      setSelectedFindingId(null);
      if (filter) setSeverityFilter(filter);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToSection = (section: ActiveSection, findingId: string) => {
    setActiveSection(section);
    setTimeout(() => {
      const target = document.getElementById(`${section}-${findingId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 60);
  };

  const handleUpdateFinding = (updated: Finding) => {
    setReport((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      findings: prev.findings.map((f) => (f.id === updated.id ? updated : f)),
    }));
  };

  const handleDeleteFinding = (id: string) => {
    setReport((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      findings: prev.findings.filter((f) => f.id !== id),
    }));
  };

  const handleCreateFinding = (created: Finding) => {
    setReport((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      findings: [created, ...prev.findings],
    }));
    setActiveSection('findings');
    setSelectedFindingId(created.id);
  };

  const handleToggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddRetestAttempt = (findingId: string, attempt: RetestAttempt) => {
    setReport((prev) => ({
      ...prev,
      lastUpdated: new Date().toISOString(),
      findings: prev.findings.map((f) => {
        if (f.id !== findingId) return f;
        const nextStatus =
          attempt.outcome === 'Passed'
            ? 'Verified Closed'
            : attempt.outcome === 'Failed'
            ? 'In Remediation'
            : 'Pending Retest';
        return {
          ...f,
          status: nextStatus,
          closedDate: attempt.outcome === 'Passed' ? attempt.date : undefined,
          retestHistory: [attempt, ...f.retestHistory],
        };
      }),
    }));
  };

  const handleResetDemo = () => {
    setReport(INITIAL_REPORT_STATE);
    const defaults: Record<string, boolean> = {};
    for (const f of INITIAL_REPORT_STATE.findings) {
      if (f.status === 'Verified Closed') {
        f.remediationSteps.forEach((_, idx) => {
          defaults[`${f.id}:${idx}`] = true;
        });
      }
    }
    setCheckedSteps(defaults);
    setSelectedFindingId(null);
    setSeverityFilter('All');
    setResetNotice(true);
    setTimeout(() => setResetNotice(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#0F172A]">
      {/* Strictly 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#F6F7F9]/95 backdrop-blur-sm border-b border-[#E2E8F0] no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('summary')}
            className="font-serif text-lg font-semibold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
          >
            Meridian Assurance
          </button>

          <nav
            aria-label="Report sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'border-[#1E3A8A] text-[#0F172A]'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors whitespace-nowrap shrink-0"
            >
              Export Report
            </button>
          </div>
        </div>
      </header>

      {/* Mobile section navigation strip */}
      <nav
        aria-label="Mobile report sections"
        className="md:hidden border-b border-[#E2E8F0] bg-white overflow-x-auto no-print"
      >
        <div className="flex items-center gap-1 px-4 py-2 min-w-max">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#1E3A8A] text-white' : 'text-[#475569]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Quiet Report Utility Strip inside workspace canvas */}
      <div className="border-b border-[#E2E8F0] bg-white no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-mono font-medium text-[#0F172A] tabular-nums">
              {report.metadata.engagementId}
            </span>
            <span aria-hidden="true">·</span>
            <span>{report.metadata.clientOrganization}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {sanitizedMode
                ? `Sanitized mode (${redactionCount} items masked)`
                : 'Authorized lab view (synthetic values)'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSanitizedMode((prev) => !prev)}
              className="inline-flex items-center gap-1.5 font-medium text-[#0F172A] hover:text-[#1E3A8A] transition-colors whitespace-nowrap"
            >
              {sanitizedMode ? (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{sanitizedMode ? 'Show Lab Values' : 'Mask Sensitive Fields'}</span>
            </button>

            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#0F172A] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{resetNotice ? 'Restored' : 'Reset Baseline'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-8 py-10">
        {activeSection === 'summary' && (
          <ExecutiveSummaryView
            report={report}
            sanitizedMode={sanitizedMode}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'methodology' && (
          <MethodologyView report={report} sanitizedMode={sanitizedMode} />
        )}

        {activeSection === 'findings' && (
          <FindingsRegisterView
            findings={report.findings}
            sanitizedMode={sanitizedMode}
            initialSeverityFilter={severityFilter}
            selectedFindingId={selectedFindingId}
            onSelectFinding={setSelectedFindingId}
            onUpdateFinding={handleUpdateFinding}
            onDeleteFinding={handleDeleteFinding}
            onOpenNewModal={() => setShowNewModal(true)}
            onJumpToSection={handleJumpToSection}
          />
        )}

        {activeSection === 'remediation' && (
          <RemediationView
            findings={report.findings}
            sanitizedMode={sanitizedMode}
            checkedSteps={checkedSteps}
            onToggleStep={handleToggleStep}
            onUpdateFinding={handleUpdateFinding}
            onJumpToSection={handleJumpToSection}
          />
        )}

        {activeSection === 'retest' && (
          <RetestAppendixView
            findings={report.findings}
            defaultAssessor={report.metadata.leadAssessor}
            retestWindow={report.metadata.retestWindow}
            sanitizedMode={sanitizedMode}
            onAddRetestAttempt={handleAddRetestAttempt}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white mt-12 no-print">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <div>
            © 2026 Meridian Assurance · Sanitized Authorized Lab Dossier ({report.metadata.engagementId})
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('methodology')}
              className="hover:text-[#0F172A] transition-colors"
            >
              Scope &amp; Limitations
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('retest')}
              className="hover:text-[#0F172A] transition-colors"
            >
              Retest Appendix
            </button>
            <button
              type="button"
              onClick={() => setShowExportModal(true)}
              className="hover:text-[#0F172A] transition-colors"
            >
              Export Markdown
            </button>
          </div>
        </div>
      </footer>

      {showNewModal && (
        <NewFindingModal
          nextId={nextFindingId}
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateFinding}
        />
      )}

      {showExportModal && (
        <ExportModal
          report={report}
          sanitizedMode={sanitizedMode}
          onToggleSanitized={() => setSanitizedMode((prev) => !prev)}
          redactionCount={redactionCount}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}
