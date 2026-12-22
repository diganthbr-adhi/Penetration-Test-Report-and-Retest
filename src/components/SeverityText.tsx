import { CheckCircle2, Clock, AlertCircle, ShieldAlert, ShieldCheck, CircleDot } from 'lucide-react';
import { FindingStatus, Severity } from '../types/report';

export function severityColorClass(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return 'text-[#991B1B]';
    case 'High':
      return 'text-[#9A3412]';
    case 'Medium':
      return 'text-[#92400E]';
    case 'Low':
      return 'text-[#1E40AF]';
    case 'Informational':
      return 'text-[#475569]';
  }
}

export function severityBarClass(severity: Severity): string {
  switch (severity) {
    case 'Critical':
      return 'bg-[#991B1B]';
    case 'High':
      return 'bg-[#C2410C]';
    case 'Medium':
      return 'bg-[#B45309]';
    case 'Low':
      return 'bg-[#1D4ED8]';
    case 'Informational':
      return 'bg-[#64748B]';
  }
}

export function SeverityLabel({ severity, score }: { severity: Severity; score?: number }) {
  return (
    <span className={`inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap ${severityColorClass(severity)}`}>
      <span>{severity}</span>
      {score !== undefined && (
        <span className="font-mono text-xs font-medium text-[#475569] tabular-nums">
          {score.toFixed(1)}
        </span>
      )}
    </span>
  );
}

export function StatusLabel({ status }: { status: FindingStatus }) {
  switch (status) {
    case 'Verified Closed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#166534] whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Verified Closed</span>
        </span>
      );
    case 'Pending Retest':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E3A8A] whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Pending Retest</span>
        </span>
      );
    case 'In Remediation':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A3412] whitespace-nowrap">
          <CircleDot className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>In Remediation</span>
        </span>
      );
    case 'Risk Accepted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] whitespace-nowrap">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Risk Accepted</span>
        </span>
      );
    case 'Open':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] whitespace-nowrap">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Open</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
}
