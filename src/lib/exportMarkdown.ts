import { ReportState } from '../types/report';
import { formatCvssVector } from './cvss';
import { sanitizeText } from './sanitize';

export function buildMarkdownReport(state: ReportState, sanitizedMode: boolean): string {
  const s = (val: string) => sanitizeText(val, sanitizedMode);
  const { metadata, scope, methodology, findings } = state;

  const counts = {
    Critical: findings.filter((f) => f.severity === 'Critical').length,
    High: findings.filter((f) => f.severity === 'High').length,
    Medium: findings.filter((f) => f.severity === 'Medium').length,
    Low: findings.filter((f) => f.severity === 'Low').length,
    Closed: findings.filter((f) => f.status === 'Verified Closed').length,
  };

  const lines: string[] = [
    `# ${metadata.title}`,
    `**${metadata.subtitle}**`,
    '',
    `- **Engagement ID:** ${metadata.engagementId}`,
    `- **Classification:** ${sanitizedMode ? 'Sanitized Share Edition (Redacted)' : metadata.classification}`,
    `- **Report Version:** ${metadata.reportVersion}`,
    `- **Published:** ${metadata.publishedDate}`,
    `- **Authorization Reference:** ${metadata.authorizationRef}`,
    `- **Initial Assessment:** ${metadata.initialTestWindow}`,
    `- **Remediation Sprint:** ${metadata.remediationWindow}`,
    `- **Retest Verification:** ${metadata.retestWindow}`,
    `- **Lead Assessor:** ${metadata.leadAssessor} (${metadata.leadAssessorRole})`,
    `- **Engineering Counterpart:** ${metadata.engineeringLead} (${metadata.engineeringLeadRole})`,
    '',
    '---',
    '',
    '## 01. Executive Summary',
    '',
    s(metadata.executiveSummaryLead),
    '',
    ...metadata.executiveSummaryBody.map((p) => `${s(p)}\n`),
    '### Findings Distribution Summary',
    '',
    `| Critical | High | Medium | Low | Total Confirmed | Verified Closed |`,
    `| :---: | :---: | :---: | :---: | :---: | :---: |`,
    `| ${counts.Critical} | ${counts.High} | ${counts.Medium} | ${counts.Low} | ${findings.length} | ${counts.Closed} |`,
    '',
    '### Strategic Recommendations',
    '',
    ...metadata.strategicTakeaways.map((t, i) => `${i + 1}. ${s(t)}`),
    '',
    '## 02. Scope & Technical Methodology',
    '',
    '### Authorized Asset Inventory',
    '',
    '| ID | Asset | Hostname | Address Range | Type | Scope |',
    '| :--- | :--- | :--- | :--- | :--- | :--- |',
    ...scope.map(
      (item) =>
        `| ${item.id} | ${s(item.assetName)} | \`${s(item.hostname)}\` | \`${s(item.ipRange)}\` | ${item.testingType} | ${item.status} |`
    ),
    '',
    '### Assessment Phases',
    '',
    ...methodology.flatMap((phase) => [
      `#### ${phase.number}. ${phase.title} (${phase.duration})`,
      `Standards: ${phase.standards}`,
      '',
      s(phase.objective),
      '',
      ...phase.activities.map((a) => `- ${s(a)}`),
      '',
      `**Phase Deliverable:** ${phase.deliverable}`,
      '',
    ]),
    '## 03. Confirmed Findings Register',
    '',
    '| ID | Title | Severity | CVSS v3.1 | Status | Asset |',
    '| :--- | :--- | :--- | :---: | :--- | :--- |',
    ...findings.map(
      (f) =>
        `| ${f.id} | ${s(f.title)} | ${f.severity} | ${f.cvssScore.toFixed(1)} | ${f.status} | ${s(f.affectedAsset)} |`
    ),
    '',
    ...findings.flatMap((f) => [
      `---`,
      `### ${f.id}: ${s(f.title)}`,
      '',
      `- **Risk Rating:** ${f.severity} (CVSS v3.1 Base Score **${f.cvssScore.toFixed(1)}** — \`${formatCvssVector(f.cvssVector)}\`)`,
      `- **Current Status:** ${f.status}${f.closedDate ? ` (Closed ${f.closedDate})` : ''}`,
      `- **Category:** ${f.category} (${f.reference})`,
      `- **Affected Endpoint:** \`${s(f.endpoint)}\``,
      `- **Owner:** ${f.owner}`,
      '',
      `**Summary:** ${s(f.summary)}`,
      '',
      `**Technical Details:** ${s(f.technicalDetails)}`,
      '',
      `**Impact:** ${s(f.impactDescription)}`,
      '',
      '**Sanitized Evidence (Request):**',
      '```http',
      s(f.safeEvidenceRequest),
      '```',
      '',
      '**Sanitized Evidence (Observed Response):**',
      '```http',
      s(f.safeEvidenceResponse),
      '```',
      `_${s(f.sanitizationNote)}_`,
      '',
      `**Remediation Guidance:** ${s(f.remediationProposal)}`,
      '',
      ...f.remediationSteps.map((step, i) => `${i + 1}. ${s(step)}`),
      '',
      `**Reference Patch Diff (\`${f.codeFile}\`):**`,
      '```diff',
      ...f.diffLines.map((line) =>
        line.type === 'added'
          ? `+ ${line.content}`
          : line.type === 'removed'
          ? `- ${line.content}`
          : `  ${line.content}`
      ),
      '```',
      '',
      `**Retest Verification Log:**`,
      ...(f.retestHistory.length > 0
        ? f.retestHistory.flatMap((rt) => [
            `- **${rt.date}** · Assessor: ${rt.assessor} · Outcome: **${rt.outcome}** (${s(rt.environment)})`,
            `  - Method: ${s(rt.method)}`,
            '  ```text',
            ...s(rt.evidenceSnippet)
              .split('\n')
              .map((l) => `  ${l}`),
            '  ```',
            `  - Closure Notes: ${s(rt.notes)}`,
          ])
        : ['- No retest attempt recorded yet.']),
      '',
    ]),
    '## 04. Assumptions & Limitations',
    '',
    ...metadata.limitations.map((l) => `- ${s(l)}`),
    '',
  ];

  return lines.join('\n');
}

export function triggerFileDownload(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8'): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
