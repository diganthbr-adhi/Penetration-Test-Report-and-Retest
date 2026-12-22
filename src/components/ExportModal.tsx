import { useMemo, useState } from 'react';
import { Check, Copy, Download, Printer, ShieldCheck, X } from 'lucide-react';
import { ReportState } from '../types/report';
import { buildMarkdownReport, triggerFileDownload } from '../lib/exportMarkdown';

interface ExportModalProps {
  report: ReportState;
  sanitizedMode: boolean;
  onToggleSanitized: () => void;
  redactionCount: number;
  onClose: () => void;
}

export function ExportModal({
  report,
  sanitizedMode,
  onToggleSanitized,
  redactionCount,
  onClose,
}: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  const markdown = useMemo(
    () => buildMarkdownReport(report, sanitizedMode),
    [report, sanitizedMode]
  );

  const filename = sanitizedMode
    ? `${report.metadata.engagementId.toLowerCase()}-sanitized-report.md`
    : `${report.metadata.engagementId.toLowerCase()}-lab-report.md`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleDownload = () => {
    triggerFileDownload(filename, markdown);
  };

  const handlePrint = () => {
    onClose();
    setTimeout(() => {
      window.print();
    }, 150);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-lg w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <p className="font-mono text-xs text-[#64748B]">{report.metadata.engagementId}</p>
            <h2 id="export-modal-title" className="font-serif text-xl font-medium text-[#0F172A]">
              Export Penetration Test Deliverable
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-4 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-sm">
            <ShieldCheck
              className={`w-4 h-4 shrink-0 ${sanitizedMode ? 'text-[#166534]' : 'text-[#64748B]'}`}
              aria-hidden="true"
            />
            <div>
              <p className="font-medium text-[#0F172A]">
                {sanitizedMode ? 'Sanitized Share Redaction Enabled' : 'Full Authorized Lab Edition'}
              </p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {sanitizedMode
                  ? `${redactionCount} hostnames, IP segments, emails, or token strings masked`
                  : 'Displays synthetic RFC 5737 test values and .lab.example hostnames'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSanitized}
            className="px-3.5 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F1F5F9] whitespace-nowrap"
          >
            {sanitizedMode ? 'Switch to Lab Values' : 'Enable Redaction'}
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <p className="text-xs font-semibold text-[#475569] mb-2">
            Markdown Preview ({filename})
          </p>
          <pre className="p-4 bg-[#0F172A] text-[#E2E8F0] rounded-lg font-mono text-[11px] leading-relaxed max-h-[340px] overflow-auto whitespace-pre-wrap break-words">
            {markdown}
          </pre>
        </div>

        <div className="px-6 py-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3 bg-white">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Print / Save PDF</span>
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#166534]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copied ? 'Copied' : 'Copy Markdown'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554] whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download .md</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
