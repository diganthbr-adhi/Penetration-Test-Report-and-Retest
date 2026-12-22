import { useState } from 'react';
import { ReportState } from '../types/report';
import { sanitizeText } from '../lib/sanitize';

interface MethodologyViewProps {
  report: ReportState;
  sanitizedMode: boolean;
}

export function MethodologyView({ report, sanitizedMode }: MethodologyViewProps) {
  const [scopeFilter, setScopeFilter] = useState<'All' | 'In Scope' | 'Out of Scope'>('All');
  const s = (val: string) => sanitizeText(val, sanitizedMode);

  const visibleScope =
    scopeFilter === 'All'
      ? report.scope
      : report.scope.filter((item) => item.status === scopeFilter);

  return (
    <div className="space-y-12">
      <header className="space-y-3 border-b border-[#E2E8F0] pb-6">
        <p className="text-xs font-medium text-[#475569]">
          Section 02 · Standards: PTES · NIST SP 800-115 · OWASP ASVS v4.0.3
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#0F172A]">
          02. Scope &amp; Technical Methodology
        </h1>
        <p className="text-[15px] text-[#475569] max-w-[68ch] leading-relaxed">
          All testing activities were executed inside an isolated, pre-authorized lab network using synthetic accounts and non-destructive verification requests. Below is the approved asset boundary and four-phase execution framework.
        </p>
      </header>

      {/* Asset Scope Table */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-2xl font-medium text-[#0F172A]">
            Authorized Lab Asset Inventory
          </h2>
          <div className="inline-flex items-center gap-1 p-1 bg-[#E2E8F0]/70 rounded-md no-print">
            {(['All', 'In Scope', 'Out of Scope'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setScopeFilter(option)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 ${
                  scopeFilter === option
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-x-auto print-flat">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-semibold text-[#475569] bg-[#F8FAFC]">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Asset Name</th>
                <th className="py-3 px-4">Hostname</th>
                <th className="py-3 px-4">Address (RFC 5737)</th>
                <th className="py-3 px-4">Assessment Type</th>
                <th className="py-3 px-4 text-right">Boundary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {visibleScope.map((item) => (
                <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-xs text-[#475569] tabular-nums whitespace-nowrap">
                    {item.id}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                    <div>{item.assetName}</div>
                    <div className="text-xs font-normal text-[#64748B]">{item.environment}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#334155]">
                    {s(item.hostname)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[#334155] tabular-nums">
                    {s(item.ipRange)}
                  </td>
                  <td className="py-3.5 px-4 text-[#475569]">{item.testingType}</td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    <span
                      className={`text-xs font-semibold ${
                        item.status === 'In Scope' ? 'text-[#166534]' : 'text-[#64748B]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Four-Phase Assessment Methodology */}
      <section className="space-y-6">
        <h2 className="font-serif text-2xl font-medium text-[#0F172A]">
          Assessment Execution Framework
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {report.methodology.map((phase) => (
            <article
              key={phase.number}
              className="bg-white border border-[#E2E8F0] rounded-lg p-6 flex flex-col justify-between space-y-5 print-avoid-break print-flat"
            >
              <div className="space-y-3">
                <p className="font-mono text-xs text-[#475569] tabular-nums">
                  Phase {phase.number} · {phase.duration} · {phase.standards}
                </p>
                <h3 className="font-serif text-xl font-medium text-[#0F172A] leading-snug">
                  {phase.title}
                </h3>
                <p className="text-sm text-[#334155] leading-relaxed">{phase.objective}</p>
                <ul className="space-y-2 pt-2 text-sm text-[#475569]">
                  {phase.activities.map((activity, idx) => (
                    <li key={idx} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                      <span className="text-[#1E3A8A] font-semibold" aria-hidden="true">
                        –
                      </span>
                      <span>{activity}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#F1F5F9] text-xs text-[#475569]">
                <span className="font-semibold text-[#0F172A]">Output:</span> {phase.deliverable}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Assumptions & Limitations */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-[#E2E8F0] print-avoid-break">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="font-serif text-2xl font-medium text-[#0F172A]">
            Rules of Engagement &amp; Limitations
          </h2>
          <p className="text-sm text-[#475569] leading-relaxed">
            Responsible testing boundaries observed throughout the engagement to protect stability and ensure safe, sanitized reporting.
          </p>
        </div>
        <div className="lg:col-span-8">
          <ul className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0]">
            {report.metadata.limitations.map((limitation, idx) => (
              <li key={idx} className="py-4 text-sm text-[#334155] leading-relaxed grid grid-cols-[2rem_1fr] gap-2">
                <span className="font-mono text-xs text-[#64748B] tabular-nums pt-0.5">
                  0{idx + 1}.
                </span>
                <span>{s(limitation)}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
