import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { CvssVector, Finding } from '../types/report';
import { calculateCvssBaseScore, formatCvssVector, severityFromScore } from '../lib/cvss';

interface NewFindingModalProps {
  nextId: string;
  onClose: () => void;
  onCreate: (finding: Finding) => void;
}

const DEFAULT_VECTOR: CvssVector = {
  av: 'N',
  ac: 'L',
  pr: 'L',
  ui: 'N',
  s: 'U',
  c: 'L',
  i: 'L',
  a: 'N',
};

export function NewFindingModal({ nextId, onClose, onCreate }: NewFindingModalProps) {
  const [title, setTitle] = useState('');
  const [affectedAsset, setAffectedAsset] = useState('Statement & Account API Gateway');
  const [endpoint, setEndpoint] = useState('GET /api/v2/resource');
  const [category, setCategory] = useState('OWASP API1:2023 · Access Control');
  const [reference, setReference] = useState('CWE-284');
  const [owner, setOwner] = useState('Platform Engineering Team');
  const [summary, setSummary] = useState('');
  const [safeRequest, setSafeRequest] = useState('GET /api/v2/resource HTTP/1.1\nHost: api-gateway.lab.example');
  const [safeResponse, setSafeResponse] = useState('HTTP/1.1 200 OK\n{"note": "Sanitized lab output"}');
  const [remediation, setRemediation] = useState('');
  const [vector, setVector] = useState<CvssVector>(DEFAULT_VECTOR);

  const score = calculateCvssBaseScore(vector);
  const severity = severityFromScore(score);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;

    const today = new Date().toISOString().slice(0, 10);
    const finding: Finding = {
      id: nextId,
      title: title.trim(),
      severity,
      cvssVector: vector,
      cvssScore: score,
      status: 'Open',
      category: category.trim(),
      reference: reference.trim(),
      affectedAsset: affectedAsset.trim(),
      endpoint: endpoint.trim(),
      owner: owner.trim(),
      discoveredDate: today,
      targetClosureDate: '2027-01-15',
      likelihood: score >= 7 ? 'High' : score >= 4 ? 'Medium' : 'Low',
      businessImpact: score >= 9 ? 'Severe' : score >= 7 ? 'Significant' : score >= 4 ? 'Moderate' : 'Minor',
      summary: summary.trim(),
      technicalDetails: summary.trim(),
      impactDescription:
        'Confirmed inside the authorized lab environment; requires remediation review to prevent exposure in higher environments.',
      safeEvidenceRequest: safeRequest.trim(),
      safeEvidenceResponse: safeResponse.trim(),
      sanitizationNote: 'Entered with sanitized synthetic lab values.',
      remediationProposal:
        remediation.trim() || 'Apply least-privilege authorization and strict server-side input validation.',
      remediationSteps: [
        'Validate the root cause with the owning engineering team.',
        'Deploy the minimal code fix with automated regression tests.',
        'Schedule independent retest verification.',
      ],
      codeFile: 'src/routes/handler.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'removed', content: '// Prior unvalidated implementation' },
        { type: 'added', content: '// Enforce explicit validation and access check' },
      ],
      retestHistory: [],
    };
    onCreate(finding);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-finding-title"
    >
      <div className="bg-white border border-[#CBD5E1] rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0]">
          <div>
            <p className="font-mono text-xs text-[#64748B]">{nextId}</p>
            <h2 id="new-finding-title" className="font-serif text-xl font-medium text-[#0F172A]">
              Log New Lab Finding
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-[#64748B] hover:text-[#0F172A] rounded-md"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-sm">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#334155]">Finding Title *</label>
            <input
              required
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Missing Rate Limiting on Password Reset Endpoint"
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Affected Asset</span>
              <input
                type="text"
                value={affectedAsset}
                onChange={(e) => setAffectedAsset(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Endpoint / Component</span>
              <input
                type="text"
                value={endpoint}
                onChange={(e) => setEndpoint(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md font-mono text-xs text-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Category</span>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Reference (CWE / ASVS)</span>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A]"
              />
            </label>
          </div>

          {/* Compact Live CVSS Scorer */}
          <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#0F172A]">CVSS v3.1 Base Score</span>
              <span className="font-mono text-sm font-semibold text-[#1E3A8A] tabular-nums">
                {score.toFixed(1)} · {severity}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {(
                [
                  { key: 'av', label: 'AV', opts: [['N', 'Network'], ['A', 'Adjacent'], ['L', 'Local'], ['P', 'Physical']] },
                  { key: 'ac', label: 'AC', opts: [['L', 'Low'], ['H', 'High']] },
                  { key: 'pr', label: 'PR', opts: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'ui', label: 'UI', opts: [['N', 'None'], ['R', 'Required']] },
                  { key: 's', label: 'Scope', opts: [['U', 'Unchanged'], ['C', 'Changed']] },
                  { key: 'c', label: 'Conf.', opts: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'i', label: 'Integ.', opts: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                  { key: 'a', label: 'Avail.', opts: [['N', 'None'], ['L', 'Low'], ['H', 'High']] },
                ] as const
              ).map(({ key, label, opts }) => (
                <label key={key} className="space-y-1 block">
                  <span className="text-[#475569] font-medium">{label}</span>
                  <select
                    value={vector[key]}
                    onChange={(e) =>
                      setVector((prev) => ({
                        ...prev,
                        [key]: e.target.value as CvssVector[typeof key],
                      }))
                    }
                    className="w-full px-2 py-1.5 bg-white border border-[#CBD5E1] rounded-sm text-[#0F172A]"
                  >
                    {opts.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <p className="font-mono text-[11px] text-[#64748B] tabular-nums">
              {formatCvssVector(vector)}
            </p>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-[#334155]">Finding Summary *</span>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Describe the verified security weakness clearly and concisely..."
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1E3A8A]/30"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-[#334155]">Proposed Remediation</span>
            <textarea
              rows={2}
              value={remediation}
              onChange={(e) => setRemediation(e.target.value)}
              placeholder="Describe the root-cause fix recommended for engineering..."
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Sanitized Request</span>
              <textarea
                rows={3}
                value={safeRequest}
                onChange={(e) => setSafeRequest(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md font-mono text-xs text-[#0F172A]"
              />
            </label>
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-[#334155]">Sanitized Response</span>
              <textarea
                rows={3}
                value={safeResponse}
                onChange={(e) => setSafeResponse(e.target.value)}
                className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md font-mono text-xs text-[#0F172A]"
              />
            </label>
          </div>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-[#334155]">Remediation Owner</span>
            <input
              type="text"
              value={owner}
              onChange={(e) => setOwner(e.target.value)}
              className="w-full px-3 py-2 border border-[#CBD5E1] rounded-md text-[#0F172A]"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-[#334155] bg-white border border-[#CBD5E1] rounded-md hover:bg-[#F8FAFC]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-medium text-white bg-[#1E3A8A] rounded-md hover:bg-[#172554]"
            >
              Save Finding
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
