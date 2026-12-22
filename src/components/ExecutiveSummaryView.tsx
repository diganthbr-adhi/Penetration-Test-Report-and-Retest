import { useState } from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { ActiveSection, ReportState, Severity } from '../types/report';
import { sanitizeText } from '../lib/sanitize';
import { severityBarClass, severityColorClass } from './SeverityText';

interface ExecutiveSummaryViewProps {
  report: ReportState;
  sanitizedMode: boolean;
  onNavigate: (section: ActiveSection, severityFilter?: Severity | 'All') => void;
}

const COVER_IMAGE_PATH = '/src/assets/images/lab_topology_cover_1797956278634.jpg';
const ASSESSOR_PORTRAIT_PATH = '/src/assets/images/lead_assessor_portrait_1797956279296.jpg';

export function ExecutiveSummaryView({
  report,
  sanitizedMode,
  onNavigate,
}: ExecutiveSummaryViewProps) {
  const [coverFailed, setCoverFailed] = useState(false);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const s = (val: string) => sanitizeText(val, sanitizedMode);

  const { metadata, findings } = report;

  const severities: Severity[] = ['Critical', 'High', 'Medium', 'Low'];
  const countBySeverity = severities.map((sev) => ({
    severity: sev,
    total: findings.filter((f) => f.severity === sev).length,
    closed: findings.filter((f) => f.severity === sev && f.status === 'Verified Closed').length,
  }));

  const highRiskTotal = findings.filter((f) => f.severity === 'Critical' || f.severity === 'High').length;
  const highRiskClosed = findings.filter(
    (f) => (f.severity === 'Critical' || f.severity === 'High') && f.status === 'Verified Closed'
  ).length;
  const verifiedClosed = findings.filter((f) => f.status === 'Verified Closed').length;
  const pendingRetest = findings.filter((f) => f.status === 'Pending Retest').length;
  const maxScore = findings.length > 0 ? Math.max(...findings.map((f) => f.cvssScore)) : 0;

  return (
    <div className="space-y-12">
      {/* Cover Hero Split — balanced 2-column with items-stretch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch pt-2">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#475569] tabular-nums">
              {metadata.engagementId} · {metadata.reportVersion} · {metadata.publishedDate}
            </p>
            <h1 className="font-serif text-[clamp(2.15rem,3.6vw,3.3rem)] font-medium leading-[1.1] tracking-tight text-[#0F172A]">
              {metadata.title}
            </h1>
            <p className="text-base sm:text-lg text-[#475569] leading-relaxed max-w-[60ch]">
              {metadata.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('findings')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Review Findings Register</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('retest')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Retest Appendix</span>
            </button>
          </div>
        </div>

        <figure className="lg:col-span-5 flex flex-col">
          <div className="flex-1 min-h-[240px] lg:min-h-[300px] bg-white border border-[#E2E8F0] rounded-lg overflow-hidden print-flat">
            {!coverFailed ? (
              <img
                src={COVER_IMAGE_PATH}
                alt="Minimalist architectural diagram of the authorized isolated security testing lab topology"
                referrerPolicy="no-referrer"
                onError={() => setCoverFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#F1F5F9] to-[#E2E8F0]">
                <ShieldCheck className="w-10 h-10 text-[#1E3A8A] mb-3" aria-hidden="true" />
                <p className="font-serif text-lg text-[#0F172A]">Isolated Lab Segment B</p>
                <p className="text-xs text-[#475569] mt-1">RFC 5737 Test Network Architecture</p>
              </div>
            )}
          </div>
          <figcaption className="text-xs text-[#64748B] italic mt-2">
            Fig. 1 — Logical segmentation of the authorized lab environment evaluated under signed Rules of Engagement.
          </figcaption>
        </figure>
      </section>

      {/* Full-Width 4-Column Summary KPI Strip directly below hero split */}
      <section className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E2E8F0] bg-white print-flat">
        <div className="p-6 border-b lg:border-b-0 border-r border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#475569]">Confirmed Findings</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {findings.length}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tabular-nums">
            Peak CVSS {maxScore.toFixed(1)} · Initial test window
          </p>
        </div>

        <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#475569]">Critical &amp; High Closed</p>
          <p className="font-mono text-3xl font-semibold text-[#166534] tabular-nums mt-2">
            {highRiskClosed}/{highRiskTotal}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tabular-nums">
            {highRiskTotal > 0 ? Math.round((highRiskClosed / highRiskTotal) * 100) : 100}% independently retested
          </p>
        </div>

        <div className="p-6 border-r border-[#E2E8F0]">
          <p className="text-xs font-medium text-[#475569]">Total Verified Closed</p>
          <p className="font-mono text-3xl font-semibold text-[#0F172A] tabular-nums mt-2">
            {verifiedClosed}/{findings.length}
          </p>
          <p className="text-xs text-[#64748B] mt-1 tabular-nums">
            Evidence archived in appendix
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-medium text-[#475569]">Pending Retest Verification</p>
          <p className="font-mono text-3xl font-semibold text-[#1E3A8A] tabular-nums mt-2">
            {pendingRetest}
          </p>
          <p className="text-xs text-[#64748B] mt-1">
            {pendingRetest > 0 ? 'Ready for assessor sign-off' : 'No verification backlog'}
          </p>
        </div>
      </section>

      {/* Asymmetric Reading Canvas: 70% Executive Narrative / 30% Document Control Sheet */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <article className="lg:col-span-8 space-y-8">
          <div className="space-y-5">
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#0F172A]">
              01. Executive Summary
            </h2>
            <p className="text-lg font-normal text-[#0F172A] leading-relaxed max-w-[68ch] first-letter:font-serif first-letter:text-5xl first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:leading-[0.9] first-letter:text-[#1E3A8A]">
              {s(metadata.executiveSummaryLead)}
            </p>
            <div className="space-y-4 text-[15px] text-[#334155] leading-[1.75] max-w-[68ch]">
              {metadata.executiveSummaryBody.map((paragraph, index) => (
                <p key={index}>{s(paragraph)}</p>
              ))}
            </div>
          </div>

          {/* Interactive Risk Distribution Bar Breakdown */}
          <div className="pt-6 border-t border-[#E2E8F0] space-y-5 print-avoid-break">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-xl font-medium text-[#0F172A]">
                Findings by Severity &amp; Closure Progress
              </h3>
              <p className="text-xs text-[#64748B]">Select a severity row to filter the register</p>
            </div>

            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
              {countBySeverity.map(({ severity, total, closed }) => {
                const widthPct = findings.length > 0 ? Math.max((total / findings.length) * 100, total > 0 ? 12 : 0) : 0;
                const closedPct = total > 0 ? (closed / total) * 100 : 0;
                return (
                  <button
                    key={severity}
                    type="button"
                    onClick={() => onNavigate('findings', severity)}
                    className="w-full py-3.5 px-2 grid grid-cols-12 gap-4 items-center text-left hover:bg-white transition-colors"
                  >
                    <span className={`col-span-3 sm:col-span-2 text-sm font-semibold ${severityColorClass(severity)}`}>
                      {severity}
                    </span>
                    <div className="col-span-5 sm:col-span-6 h-2.5 bg-[#E2E8F0] rounded-sm overflow-hidden">
                      <div
                        className={`h-full ${severityBarClass(severity)} transition-opacity`}
                        style={{ width: `${widthPct}%` }}
                        aria-hidden="true"
                      />
                    </div>
                    <span className="col-span-4 font-mono text-xs text-[#475569] tabular-nums text-right">
                      {total} {total === 1 ? 'finding' : 'findings'} · {closed} closed ({Math.round(closedPct)}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Strategic Takeaways */}
          <div className="pt-6 border-t border-[#E2E8F0] space-y-4 print-avoid-break">
            <h3 className="font-serif text-xl font-medium text-[#0F172A]">
              Priority Engineering Takeaways
            </h3>
            <ol className="space-y-3 text-[15px] text-[#334155] leading-relaxed max-w-[68ch]">
              {metadata.strategicTakeaways.map((item, idx) => (
                <li key={idx} className="grid grid-cols-[2rem_1fr] gap-2">
                  <span className="font-mono text-xs font-semibold text-[#1E3A8A] tabular-nums pt-1">
                    0{idx + 1}.
                  </span>
                  <span>{s(item)}</span>
                </li>
              ))}
            </ol>
          </div>
        </article>

        {/* Right Margin Document Control Rail */}
        <aside className="lg:col-span-4 space-y-8 print-avoid-break">
          <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-5 print-flat">
            <h3 className="font-serif text-lg font-medium text-[#0F172A] pb-3 border-b border-[#E2E8F0]">
              Document Control
            </h3>
            <dl className="divide-y divide-[#F1F5F9] text-sm">
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Engagement Reference</dt>
                <dd className="font-mono text-xs font-medium text-[#0F172A] mt-0.5 tabular-nums">
                  {metadata.engagementId}
                </dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Authorization</dt>
                <dd className="text-[#0F172A] font-medium mt-0.5">{metadata.authorizationRef}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Target Environment</dt>
                <dd className="text-[#0F172A] mt-0.5">{s(metadata.environmentName)}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Initial Test Window</dt>
                <dd className="text-[#0F172A] mt-0.5 tabular-nums">{metadata.initialTestWindow}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Remediation Sprint</dt>
                <dd className="text-[#0F172A] mt-0.5 tabular-nums">{metadata.remediationWindow}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Retest Window</dt>
                <dd className="text-[#0F172A] mt-0.5 tabular-nums">{metadata.retestWindow}</dd>
              </div>
              <div className="py-2.5">
                <dt className="text-xs text-[#64748B]">Distribution Policy</dt>
                <dd className="text-[#0F172A] mt-0.5">
                  {sanitizedMode ? 'Sanitized Share Edition (Active Redaction)' : metadata.classification}
                </dd>
              </div>
            </dl>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-lg p-6 space-y-4 print-flat">
            <h3 className="font-serif text-lg font-medium text-[#0F172A] pb-3 border-b border-[#E2E8F0]">
              Assessment Contacts
            </h3>
            <div className="flex items-center gap-3.5">
              {!portraitFailed ? (
                <img
                  src={ASSESSOR_PORTRAIT_PATH}
                  alt={metadata.leadAssessor}
                  referrerPolicy="no-referrer"
                  onError={() => setPortraitFailed(true)}
                  className="w-12 h-12 rounded-full object-cover object-top shrink-0 border border-[#E2E8F0]"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-[#E2E8F0] flex items-center justify-center text-sm font-semibold text-[#1E3A8A] shrink-0">
                  EV
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#0F172A] truncate">{metadata.leadAssessor}</p>
                <p className="text-xs text-[#475569] leading-snug">{metadata.leadAssessorRole}</p>
              </div>
            </div>
            <div className="pt-3 border-t border-[#F1F5F9]">
              <p className="text-sm font-semibold text-[#0F172A]">{metadata.engineeringLead}</p>
              <p className="text-xs text-[#475569] mt-0.5">{metadata.engineeringLeadRole}</p>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}
