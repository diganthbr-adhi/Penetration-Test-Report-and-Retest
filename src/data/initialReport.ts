import { ReportState } from '../types/report';
import { calculateCvssBaseScore } from '../lib/cvss';

const v1 = { av: 'N', ac: 'L', pr: 'L', ui: 'N', s: 'U', c: 'H', i: 'H', a: 'N' } as const;
const v2 = { av: 'N', ac: 'L', pr: 'L', ui: 'N', s: 'C', c: 'H', i: 'N', a: 'N' } as const;
const v3 = { av: 'N', ac: 'L', pr: 'H', ui: 'N', s: 'C', c: 'H', i: 'L', a: 'N' } as const;
const v4 = { av: 'N', ac: 'L', pr: 'L', ui: 'R', s: 'C', c: 'L', i: 'L', a: 'N' } as const;
const v5 = { av: 'N', ac: 'H', pr: 'N', ui: 'R', s: 'U', c: 'L', i: 'H', a: 'N' } as const;
const v6 = { av: 'N', ac: 'L', pr: 'N', ui: 'N', s: 'U', c: 'L', i: 'N', a: 'N' } as const;
const v7 = { av: 'A', ac: 'H', pr: 'N', ui: 'N', s: 'U', c: 'L', i: 'N', a: 'N' } as const;

export const INITIAL_REPORT_STATE: ReportState = {
  lastUpdated: '2026-12-22T08:15:00Z',
  metadata: {
    engagementId: 'MA-2026-LAB-014',
    title: 'Authorized Security Lab Penetration Test & Retest Report',
    subtitle: 'Northstar Financial Sandbox — Application, API Gateway, and Identity Controls',
    clientOrganization: 'Northstar Financial Group (Authorized Lab Division)',
    environmentName: 'Isolated Staging Sandbox · Segment B',
    classification: 'Sanitized Distribution · TLP:AMBER+STRICT (Redacted Edition)',
    reportVersion: 'Version 2.0 — Final Retest Edition',
    initialTestWindow: 'November 16 – November 27, 2026',
    remediationWindow: 'November 30 – December 11, 2026',
    retestWindow: 'December 14 – December 18, 2026',
    publishedDate: 'December 22, 2026',
    leadAssessor: 'Elena Vance',
    leadAssessorRole: 'Principal Security Assessor, Meridian Assurance',
    engineeringLead: 'Marcus Lindholm',
    engineeringLeadRole: 'Staff Platform Engineer, Northstar Lab Team',
    authorizationRef: 'AUTH-LAB-2026-1109 (Signed Rules of Engagement)',
    executiveSummaryLead:
      'Meridian Assurance conducted a time-boxed, authorized gray-box penetration test against the Northstar Financial isolated lab environment between November 16 and November 27, 2026, followed by collaborative remediation review and independent retest verification concluding December 18, 2026.',
    executiveSummaryBody: [
      'The assessment evaluated external-facing sandbox gateways, multi-tenant document APIs, compliance workflows, and identity session management controls against OWASP ASVS v4.0.3 (Level 2) and the OWASP API Security Top 10. All testing used benign, non-destructive verification requests inside the approved test window with continuous logging coordinated alongside the engineering team.',
      'During the initial assessment window, seven confirmed security findings were documented: one Critical, two High, two Medium, and two Low severity issues. The highest-risk flaws centered on missing tenant authorization enforcement in statement exports, insufficient egress controls in webhook previews, and unsafe SQL string assembly inside the administrative audit search endpoint.',
      'Following targeted engineering patches deployed during the two-week remediation sprint, Meridian Assurance executed independent regression tests. All three Critical and High findings (100%) and one Medium finding are verified closed with reproducible evidence. One Medium finding awaits final retest confirmation, one Low finding remains in active remediation, and one lab-only Low observation is formally risk-accepted under scheduled certificate automation.',
    ],
    strategicTakeaways: [
      'Centralize object-level tenant authorization in a single policy middleware rather than relying on per-route manual checks.',
      'Route all outbound server-side fetches through a hardened egress proxy enforcing DNS resolution checks and strict host allowlists.',
      'Enforce static analysis rules and pre-merge pull request gates to prohibit string-concatenated SQL queries and raw HTML rendering.',
      'Maintain automated negative authorization regression tests in CI so closed findings cannot regress in future sandbox releases.',
    ],
    limitations: [
      'Testing was strictly confined to synthetic accounts, seeded mock statements, and RFC 5737 TEST-NET lab subnets under signed Rules of Engagement.',
      'Volumetric denial-of-service stress testing, physical facility access, and social engineering campaigns were explicitly excluded from scope.',
      'Evidence excerpts in this deliverable have been sanitized to remove internal tokens, cookie values, tenant identifiers, and full infrastructure addressing.',
      'Findings reflect point-in-time architecture and configuration observed through December 18, 2026; subsequent deployments require change-based re-validation.',
    ],
  },
  scope: [
    {
      id: 'SC-01',
      assetName: 'Statement & Account API Gateway',
      hostname: 'api-gateway.lab.example',
      ipRange: '198.51.100.10/32',
      environment: 'Isolated Lab · Container Cluster A',
      testingType: 'Gray-box API & Authorization',
      status: 'In Scope',
    },
    {
      id: 'SC-02',
      assetName: 'Compliance & Reporting Portal',
      hostname: 'portal.lab.example',
      ipRange: '198.51.100.24/32',
      environment: 'Isolated Lab · Web Frontend',
      testingType: 'Gray-box Web Application',
      status: 'In Scope',
    },
    {
      id: 'SC-03',
      assetName: 'Webhook Integration Worker',
      hostname: 'webhooks.lab.example',
      ipRange: '198.51.100.38/32',
      environment: 'Isolated Lab · Internal Egress Subnet',
      testingType: 'Egress & Input Validation',
      status: 'In Scope',
    },
    {
      id: 'SC-04',
      assetName: 'Audit Log Search Service',
      hostname: 'audit-admin.lab.example',
      ipRange: '203.0.113.20/32',
      environment: 'Isolated Lab · Admin VPN Zone',
      testingType: 'Role-Based Access & Injection',
      status: 'In Scope',
    },
    {
      id: 'SC-05',
      assetName: 'Identity Provider (Production Mirror)',
      hostname: 'sso-prod.corp.example',
      ipRange: '192.0.2.5/32',
      environment: 'External Production Infrastructure',
      testingType: 'Excluded from Rules of Engagement',
      status: 'Out of Scope',
    },
  ],
  methodology: [
    {
      number: '01',
      title: 'Scoping, Authorization & Baseline Threat Modeling',
      duration: 'Days 1 – 2',
      standards: 'PTES Pre-Engagement · NIST SP 800-115',
      objective:
        'Validate signed Rules of Engagement, establish safe communication escalation channels, confirm test accounts across role tiers, and map high-value data flows.',
      activities: [
        'Verified emergency stop contacts and safe source IP allowlisting for authorized assessment traffic.',
        'Reviewed OpenAPI schemas and architecture diagrams to locate trust boundaries and tenant isolation points.',
        'Provisioned distinct unprivileged, manager, and administrator test identities using synthetic lab records.',
      ],
      deliverable: 'Signed Test Plan & Asset Boundary Inventory',
    },
    {
      number: '02',
      title: 'Discovery, Authentication & Access Control Analysis',
      duration: 'Days 3 – 5',
      standards: 'OWASP ASVS v4.0.3 (V2, V3, V4) · API1:2023',
      objective:
        'Systematically test session lifecycle management, multi-tenant authorization boundaries, privilege escalation paths, and object identifier predictability.',
      activities: [
        'Cross-tested horizontal and vertical access rules across every REST endpoint using paired synthetic tenant tokens.',
        'Audited cookie attributes, token expiry behavior, logout invalidation, and cross-origin CSRF protections.',
        'Checked error responses and administrative routes for inadvertent disclosure of internal state.',
      ],
      deliverable: 'Authorization Matrix & Candidate Issue Log',
    },
    {
      number: '03',
      title: 'Targeted Input Validation & Egress Verification',
      duration: 'Days 6 – 8',
      standards: 'OWASP ASVS (V5, V12) · API7:2023',
      objective:
        'Evaluate database query construction, HTML/Markdown output encoding, and outbound URL fetchers using strictly benign, non-destructive proof payloads.',
      activities: [
        'Tested parameterized boundaries on search, sorting, and filtering parameters without extracting real user records.',
        'Validated server-side URL preview handling against an isolated lab canary listener simulating cloud metadata endpoints.',
        'Reviewed browser rendering of user-generated notes using inert DOM markers to verify encoding and CSP enforcement.',
      ],
      deliverable: 'Confirmed Findings Dossier with Safe Evidence',
    },
    {
      number: '04',
      title: 'Collaborative Remediation & Evidence-Based Retest',
      duration: 'Sprint + Retest Week',
      standards: 'Responsible Closure · Regression Verification',
      objective:
        'Partner with platform engineering to review code-level fixes, validate root-cause removal rather than brittle perimeter filters, and record repeatable closure evidence.',
      activities: [
        'Conducted joint patch design reviews covering policy middleware, prepared statements, and strict egress allowlists.',
        'Re-executed original proof requests and expanded bypass variations (encodings, redirects, cross-role swaps).',
        'Documented formal closure, pending verification items, and compensating controls for accepted residual risks.',
      ],
      deliverable: 'Sanitized Final Report & Retest Closure Appendix',
    },
  ],
  findings: [
    {
      id: 'LAB-01',
      title: 'Broken Object Level Authorization on Account Statement Export API',
      severity: 'Critical',
      cvssVector: { ...v1 },
      cvssScore: calculateCvssBaseScore(v1),
      status: 'Verified Closed',
      category: 'OWASP API1:2023 · Broken Object Level Authorization',
      reference: 'CWE-639 / ASVS V4.2.1',
      affectedAsset: 'Statement & Account API Gateway',
      endpoint: 'GET /api/v2/statements/{statementId}/export',
      owner: 'Identity & Billing API Team',
      discoveredDate: '2026-11-18',
      targetClosureDate: '2026-12-04',
      closedDate: '2026-12-15',
      likelihood: 'High',
      businessImpact: 'Severe',
      summary:
        'An authenticated standard user could download statement export metadata belonging to another synthetic lab tenant by substituting sequential integer identifiers in the request path.',
      technicalDetails:
        'The export controller retrieved statement records directly by primary key (`statementId`) without verifying that the record `tenant_id` matched the authenticated principal’s session claim. Sequential integers allowed reliable enumeration across seeded sandbox accounts.',
      impactDescription:
        'In a production-equivalent environment, any low-privilege authenticated user could systematically enumerate and retrieve confidential financial statements belonging to other customers, violating tenant confidentiality and regulatory obligations.',
      safeEvidenceRequest: `GET /api/v2/statements/10482/export HTTP/1.1
Host: api-gateway.lab.example
Authorization: Bearer lab_tok_tenantA_9f2a81c4d3e7
Accept: application/pdf`,
      safeEvidenceResponse: `HTTP/1.1 200 OK
Content-Type: application/json
X-Request-Id: req-20261118-0412

{
  "statementId": 10482,
  "tenantRef": "tenant-B-synthetic",
  "period": "2026-10",
  "documentSha256": "e3b0c442...[TRUNCATED_HASH]",
  "note": "Test stopped immediately after confirming cross-tenant metadata return."
}`,
      sanitizationNote:
        'Response payload truncated to non-sensitive metadata fields; synthetic tenant token masked in sanitized edition.',
      remediationProposal:
        'Enforce tenant-scoped authorization directly in the database access layer so every read requires both the record identifier and the authenticated caller’s tenant context. Replace sequential integer IDs in public routes with opaque UUIDv4 identifiers.',
      remediationSteps: [
        'Extract `tenantId` exclusively from the verified server-side session token, never from request parameters.',
        'Update repository query to filter `WHERE public_id = $1 AND tenant_id = $2`.',
        'Return uniform `404 Not Found` for both nonexistent and unauthorized identifiers to prevent enumeration.',
        'Add automated cross-tenant negative tests to the CI integration suite.',
      ],
      codeFile: 'src/routes/statementsExport.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'context', content: 'router.get("/api/v2/statements/:statementId/export", requireAuth, async (req, res) => {' },
        { type: 'removed', content: '  const stmt = await db.query("SELECT * FROM statements WHERE id = $1", [req.params.statementId]);' },
        { type: 'removed', content: '  if (!stmt.rows[0]) return res.status(404).json({ error: "Not found" });' },
        { type: 'added', content: '  const statementId = assertUuid(req.params.statementId);' },
        { type: 'added', content: '  const stmt = await db.query(' },
        { type: 'added', content: '    "SELECT public_id, period, storage_key FROM statements WHERE public_id = $1 AND tenant_id = $2",' },
        { type: 'added', content: '    [statementId, req.user.tenantId]' },
        { type: 'added', content: '  );' },
        { type: 'added', content: '  if (!stmt.rows[0]) return res.status(404).json({ error: "Statement unavailable" });' },
        { type: 'context', content: '  return sendSignedExport(res, stmt.rows[0]);' },
        { type: 'context', content: '});' },
      ],
      retestHistory: [
        {
          id: 'RT-01-A',
          date: '2026-12-15',
          assessor: 'Elena Vance',
          environment: 'api-gateway.lab.example (Build v2.14.3)',
          outcome: 'Passed',
          method: 'Replayed cross-tenant export requests across 25 seeded synthetic statement pairs using Tenant A and Tenant B tokens, plus malformed integer IDs.',
          evidenceSnippet: `GET /api/v2/statements/7a9f2c10-4b81-4f3a-9d21-6c802b1140ef/export
Authorization: Bearer lab_tok_tenantA_9f2a81c4d3e7
-> HTTP/1.1 404 Not Found
-> {"error":"Statement unavailable"} (0 bytes leaked; integer ID rejected with 400)`,
          notes: 'Tenant isolation verified both via HTTP status consistency and identical response timing across authorized vs. foreign IDs.',
        },
      ],
    },
    {
      id: 'LAB-02',
      title: 'Server-Side Request Forgery in Outbound Webhook Preview Endpoint',
      severity: 'High',
      cvssVector: { ...v2 },
      cvssScore: calculateCvssBaseScore(v2),
      status: 'Verified Closed',
      category: 'OWASP API7:2023 · Server-Side Request Forgery',
      reference: 'CWE-918 / ASVS V12.6.1',
      affectedAsset: 'Webhook Integration Worker',
      endpoint: 'POST /api/v2/webhooks/preview',
      owner: 'Platform Infrastructure Team',
      discoveredDate: '2026-11-19',
      targetClosureDate: '2026-12-06',
      closedDate: '2026-12-16',
      likelihood: 'Medium',
      businessImpact: 'Significant',
      summary:
        'The webhook destination preview endpoint issued outbound HTTP requests to arbitrary user-provided URLs without restricting schemes, internal IP ranges, or redirect targets.',
      technicalDetails:
        'Submitted URLs were passed directly to the server-side HTTP client with redirects enabled. In the isolated lab, pointing the preview request at an authorized internal canary listener mimicking link-local metadata (`198.51.100.254` canary route) confirmed internal reachability.',
      impactDescription:
        'Attackers could pivot through the webhook worker to probe internal services, interact with administrative endpoints restricted to the private subnet, or retrieve cloud instance metadata credentials where present.',
      safeEvidenceRequest: `POST /api/v2/webhooks/preview HTTP/1.1
Host: webhooks.lab.example
Authorization: Bearer lab_tok_editor_3c18f7b0221a
Content-Type: application/json

{"targetUrl": "http://198.51.100.254/canary/health-marker"}`,
      safeEvidenceResponse: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "reachable": true,
  "upstreamStatus": 200,
  "previewExcerpt": "LAB-CANARY-INTERNAL-ONLY-DO-NOT-EXPOSE"
}`,
      sanitizationNote:
        'Test targeted a dedicated non-sensitive lab canary endpoint rather than live cloud metadata services.',
      remediationProposal:
        'Restrict outbound preview URLs to `https:`, validate resolved IP addresses against an explicit deny list of loopback, RFC 1918, carrier-grade NAT, and link-local ranges prior to connection, disable automatic redirects, and isolate egress traffic.',
      remediationSteps: [
        'Parse and validate URL scheme strictly against `https:` and block embedded userinfo credentials.',
        'Resolve DNS once and verify all returned A/AAAA records are globally routable public addresses.',
        'Disable HTTP 3xx redirect following (`redirect: "error"`) to prevent redirect-to-loopback bypasses.',
        'Pin the request socket to the pre-validated IP address and enforce a 3-second timeout and 64 KB response cap.',
      ],
      codeFile: 'src/services/webhookPreview.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'context', content: 'export async function previewWebhook(rawUrl: string) {' },
        { type: 'removed', content: '  const res = await fetch(rawUrl, { method: "GET" });' },
        { type: 'removed', content: '  return { reachable: true, upstreamStatus: res.status, previewExcerpt: await res.text() };' },
        { type: 'added', content: '  const parsed = assertHttpsAllowlistedUrl(rawUrl);' },
        { type: 'added', content: '  const resolvedIp = await resolveAndBlockPrivateRanges(parsed.hostname);' },
        { type: 'added', content: '  const res = await pinnedHttpsGet(parsed, resolvedIp, {' },
        { type: 'added', content: '    redirect: "error",' },
        { type: 'added', content: '    timeoutMs: 3000,' },
        { type: 'added', content: '    maxBytes: 4096,' },
        { type: 'added', content: '  });' },
        { type: 'added', content: '  return { reachable: true, upstreamStatus: res.status };' },
        { type: 'context', content: '}' },
      ],
      retestHistory: [
        {
          id: 'RT-02-A',
          date: '2026-12-16',
          assessor: 'Elena Vance',
          environment: 'webhooks.lab.example (Build v2.14.4)',
          outcome: 'Passed',
          method: 'Executed 14 SSRF bypass test vectors including internal canary IP, decimal IPv4 notation, IPv6-mapped loopback (`[::ffff:127.0.0.1]`), `file:` scheme, and HTTP 302 redirect chains.',
          evidenceSnippet: `POST /api/v2/webhooks/preview {"targetUrl":"http://198.51.100.254/canary/health-marker"}
-> HTTP/1.1 400 Bad Request {"error":"Destination URL violates outbound egress policy"}
Redirect chain via test relay -> blocked (redirect disabled)
Canary listener access log: 0 incoming requests received.`,
          notes: 'Verified defense-in-depth at both application validator and container egress network policy layer.',
        },
      ],
    },
    {
      id: 'LAB-03',
      title: 'SQL Injection via Dynamic Sort and Filter Assembly in Audit Search',
      severity: 'High',
      cvssVector: { ...v3 },
      cvssScore: calculateCvssBaseScore(v3),
      status: 'Verified Closed',
      category: 'OWASP A03:2021 · Injection',
      reference: 'CWE-89 / ASVS V5.3.4',
      affectedAsset: 'Audit Log Search Service',
      endpoint: 'GET /api/v1/admin/audit-logs?sortBy={col}&q={term}',
      owner: 'Core Platform Data Team',
      discoveredDate: '2026-11-20',
      targetClosureDate: '2026-12-06',
      closedDate: '2026-12-16',
      likelihood: 'Medium',
      businessImpact: 'Significant',
      summary:
        'Administrative audit search queries concatenated untrusted `sortBy` and search keyword parameters directly into a SQL statement template, permitting query syntax alteration.',
      technicalDetails:
        'Although accessible only to authenticated auditor roles inside the lab VPN zone, improper string interpolation enabled boolean logic evaluation during safe syntax verification probes against a read-only replica.',
      impactDescription:
        'If an auditor account were compromised or abused, an attacker could extract records outside their authorized scope, tamper with audit integrity assumptions, or trigger expensive database queries affecting service availability.',
      safeEvidenceRequest: `GET /api/v1/admin/audit-logs?q=login%27%20OR%20%271%27%3D%271&sortBy=created_at HTTP/1.1
Host: audit-admin.lab.example
Authorization: Bearer lab_tok_auditor_77aa14b8e110`,
      safeEvidenceResponse: `HTTP/1.1 200 OK
Content-Type: application/json

{
  "queryMeta": { "matchedCount": 418, "baselineUnfilteredCount": 418 },
  "note": "Count matched unfiltered table baseline rather than literal term (0 matches expected)."
}`,
      sanitizationNote:
        'Only benign tautology row-count comparisons were executed; zero record contents or schema metadata were exfiltrated.',
      remediationProposal:
        'Replace all interpolated SQL query strings with parameterized placeholders (`$1`, `$2`). Validate sort columns and directions strictly against an immutable server-side allowlist map.',
      remediationSteps: [
        'Introduce `ALLOWED_SORT_COLUMNS` map translating API keys to static column literals.',
        'Bind keyword search strings strictly via parameterized `ILIKE $1` arguments.',
        'Add PostgreSQL read-only role least-privilege enforcement on the audit search connection pool.',
        'Enable static ESLint/Semgrep CI rules flagging template literals inside `db.query()`.',
      ],
      codeFile: 'src/repositories/auditLogRepo.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'context', content: 'export async function searchAuditLogs(q: string, sortBy: string) {' },
        { type: 'removed', content: '  const sql = `SELECT id, actor, action, created_at FROM audit_logs WHERE action ILIKE \'%${q}%\' ORDER BY ${sortBy} DESC`;' },
        { type: 'removed', content: '  return db.query(sql);' },
        { type: 'added', content: '  const SORT_MAP: Record<string, string> = {' },
        { type: 'added', content: '    created_at: "created_at", actor: "actor_id", action: "action_code"' },
        { type: 'added', content: '  };' },
        { type: 'added', content: '  const safeColumn = SORT_MAP[sortBy] ?? "created_at";' },
        { type: 'added', content: '  const pattern = `%${escapeLikePattern(q.slice(0, 80))}%`;' },
        { type: 'added', content: '  return db.query(' },
        { type: 'added', content: '    `SELECT id, actor_id, action_code, created_at FROM audit_logs WHERE action_code ILIKE $1 ESCAPE \'\\\\\' ORDER BY ${safeColumn} DESC LIMIT 100`,' },
        { type: 'added', content: '    [pattern]' },
        { type: 'added', content: '  );' },
        { type: 'context', content: '}' },
      ],
      retestHistory: [
        {
          id: 'RT-03-A',
          date: '2026-12-16',
          assessor: 'Elena Vance',
          environment: 'audit-admin.lab.example (Build v2.14.4)',
          outcome: 'Passed',
          method: 'Repeated tautology, single-quote, comment terminator, and invalid `sortBy` identifier probes against the lab audit replica.',
          evidenceSnippet: `GET /api/v1/admin/audit-logs?q=login%27%20OR%20%271%27%3D%271&sortBy=id;SELECT%201
-> HTTP/1.1 200 OK {"queryMeta":{"matchedCount":0}}
Sort column fell back safely to allowlisted "created_at" column; zero SQL syntax errors returned.`,
          notes: 'Reviewed source diff alongside Marcus Lindholm; confirmed repository layer enforces parameterized bindings across all sibling endpoints.',
        },
      ],
    },
    {
      id: 'LAB-04',
      title: 'Stored Cross-Site Scripting in Compliance Ticket Markdown Notes',
      severity: 'Medium',
      cvssVector: { ...v4 },
      cvssScore: calculateCvssBaseScore(v4),
      status: 'Verified Closed',
      category: 'OWASP A03:2021 · Cross-Site Scripting',
      reference: 'CWE-79 / ASVS V5.3.3',
      affectedAsset: 'Compliance & Reporting Portal',
      endpoint: 'POST /api/v2/tickets/{id}/comments',
      owner: 'Frontend Portal Team',
      discoveredDate: '2026-11-21',
      targetClosureDate: '2026-12-09',
      closedDate: '2026-12-17',
      likelihood: 'Medium',
      businessImpact: 'Moderate',
      summary:
        'User-supplied Markdown ticket notes allowed raw HTML tags and inline event handlers to persist and execute in the browsers of reviewing compliance staff.',
      technicalDetails:
        'The frontend note component configured its Markdown parser with raw HTML passthrough enabled and injected rendered output directly into the DOM without an allowlist HTML sanitizer or restrictive Content Security Policy.',
      impactDescription:
        'An attacker with comment privileges could execute arbitrary JavaScript in an administrator’s portal session, potentially performing privileged actions or reading sensitive on-screen report data.',
      safeEvidenceRequest: `POST /api/v2/tickets/TCK-902/comments HTTP/1.1
Host: portal.lab.example
Authorization: Bearer lab_tok_analyst_5b81e044d20f
Content-Type: application/json

{"body": "Review update <img src=x data-lab-marker=inert-xss-check onerror=console.info('LAB_MARKER')>"}`,
      safeEvidenceResponse: `HTTP/1.1 201 Created
// Reviewer browser console observation (sandbox test session):
[INFO] LAB_MARKER executed inside portal.lab.example origin (no CSP header present)`,
      sanitizationNote:
        'Verification used an inert console log marker with zero session extraction or external network callbacks.',
      remediationProposal:
        'Disable raw HTML rendering inside the Markdown pipeline, enforce safe React JSX element rendering or strict HTML sanitization, validate link protocols (`https:` / `mailto:` only), and deploy a strict Content Security Policy header.',
      remediationSteps: [
        'Disable `allowDangerousHtml` in the Markdown parser and remove raw DOM injection sinks.',
        'Sanitize residual rich markup with an allowlist configuration blocking event handlers and script/style tags.',
        'Add HTTP header `Content-Security-Policy: default-src \'self\'; script-src \'self\' \'nonce-...\'; object-src \'none\'; base-uri \'none\'`.',
      ],
      codeFile: 'src/components/TicketNoteRenderer.tsx',
      codeLanguage: 'tsx',
      diffLines: [
        { type: 'context', content: 'export function TicketNoteRenderer({ markdown }: { markdown: string }) {' },
        { type: 'removed', content: '  const html = marked.parse(markdown, { mangle: false });' },
        { type: 'removed', content: '  return <div dangerouslySetInnerHTML={{ __html: html }} />;' },
        { type: 'added', content: '  return (' },
        { type: 'added', content: '    <ReactMarkdown' },
        { type: 'added', content: '      skipHtml' },
        { type: 'added', content: '      allowedElements={["p", "strong", "em", "ul", "ol", "li", "code", "pre", "a"]}' },
        { type: 'added', content: '      urlTransform={(url) => (url.startsWith("https://") ? url : "")}' },
        { type: 'added', content: '    >' },
        { type: 'added', content: '      {markdown}' },
        { type: 'added', content: '    </ReactMarkdown>' },
        { type: 'added', content: '  );' },
        { type: 'context', content: '}' },
      ],
      retestHistory: [
        {
          id: 'RT-04-A',
          date: '2026-12-17',
          assessor: 'Elena Vance',
          environment: 'portal.lab.example (Build v3.8.1)',
          outcome: 'Passed',
          method: 'Submitted 18 inert markup, SVG event-handler, and `javascript:` URI payloads across Chrome and Firefox sandbox sessions.',
          evidenceSnippet: `Rendered DOM node: literal escaped text or stripped element
Console marker execution: 0/18 payloads executed
Header verified: Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'`,
          notes: 'Both output rendering defense and CSP defense-in-depth confirmed active.',
        },
      ],
    },
    {
      id: 'LAB-05',
      title: 'Missing SameSite Attribute & CSRF Origin Check on Role Update Endpoint',
      severity: 'Medium',
      cvssVector: { ...v5 },
      cvssScore: calculateCvssBaseScore(v5),
      status: 'Pending Retest',
      category: 'OWASP A01:2021 · Broken Access Control / CSRF',
      reference: 'CWE-352 / ASVS V4.2.2',
      affectedAsset: 'Compliance & Reporting Portal',
      endpoint: 'PATCH /api/v2/settings/notifications',
      owner: 'Identity & Billing API Team',
      discoveredDate: '2026-11-23',
      targetClosureDate: '2026-12-23',
      likelihood: 'Low',
      businessImpact: 'Moderate',
      summary:
        'Session cookies issued by the lab portal omitted explicit `SameSite` hardening and state-changing PATCH routes did not verify an `Origin` header or anti-CSRF token.',
      technicalDetails:
        'Under browsers permitting cross-site cookie attachment during legacy testing configurations, a cross-origin HTML form submission prototype could trigger notification routing updates when an authenticated user visited an attacker-controlled page.',
      impactDescription:
        'An attacker could coerce an authenticated user’s browser into altering sandbox alert routing preferences without explicit user consent.',
      safeEvidenceRequest: `PATCH /api/v2/settings/notifications HTTP/1.1
Host: portal.lab.example
Origin: https://untrusted-poc.example
Cookie: sid_lab=9a4e7c10f28b40e1aa39
Content-Type: application/json

{"digestEmail": "redirect-canary@lab.example"}`,
      safeEvidenceResponse: `HTTP/1.1 200 OK
Set-Cookie: sid_lab=9a4e7c10f28b40e1aa39; HttpOnly; Path=/
// Missing: Secure, SameSite=Lax/Strict, and Origin mismatch rejection`,
      sanitizationNote:
        'Session cookie identifier replaced with a synthetic redacted token.',
      remediationProposal:
        'Enforce `HttpOnly; Secure; SameSite=Lax` (or `SameSite=None; Partitioned` where iframe embedding is required) on all session cookies and reject state-changing requests whose `Origin` header does not match the configured trusted host.',
      remediationSteps: [
        'Harden `res.cookie()` options globally in the session issuer module.',
        'Deploy CSRF middleware validating `Origin` against the exact configured portal origin on `POST/PUT/PATCH/DELETE`.',
        'Require `X-Requested-With` custom header for JSON mutation endpoints.',
      ],
      codeFile: 'src/middleware/csrfGuard.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'context', content: 'export function csrfGuard(req: Request, res: Response, next: NextFunction) {' },
        { type: 'removed', content: '  // No origin verification applied on mutation routes' },
        { type: 'removed', content: '  return next();' },
        { type: 'added', content: '  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();' },
        { type: 'added', content: '  const origin = req.headers.origin;' },
        { type: 'added', content: '  if (!origin || !TRUSTED_ORIGINS.has(origin)) {' },
        { type: 'added', content: '    return res.status(403).json({ error: "Cross-origin mutation blocked" });' },
        { type: 'added', content: '  }' },
        { type: 'added', content: '  return next();' },
        { type: 'context', content: '}' },
      ],
      retestHistory: [
        {
          id: 'RT-05-A',
          date: '2026-12-17',
          assessor: 'Elena Vance',
          environment: 'portal.lab.example (Staging candidate v3.8.2)',
          outcome: 'Inconclusive',
          method: 'Engineering pushed `csrfGuard` middleware to staging; awaiting cookie `Secure; SameSite` flag rollout behind TLS terminator before final sign-off.',
          evidenceSnippet: `PATCH /api/v2/settings/notifications (Origin: https://untrusted-poc.example)
-> HTTP/1.1 403 Forbidden {"error":"Cross-origin mutation blocked"}
Pending check: Verify final Set-Cookie header flags after proxy deployment.`,
          notes: 'Use the "Record Retest & Close" workflow in the Retest Appendix once TLS proxy cookie flags are verified.',
        },
      ],
    },
    {
      id: 'LAB-06',
      title: 'Verbose Framework Stack Trace Disclosure on Malformed Legacy Route',
      severity: 'Low',
      cvssVector: { ...v6 },
      cvssScore: calculateCvssBaseScore(v6),
      status: 'In Remediation',
      category: 'OWASP A05:2021 · Security Misconfiguration',
      reference: 'CWE-209 / ASVS V7.4.1',
      affectedAsset: 'Statement & Account API Gateway',
      endpoint: 'GET /api/v1/legacy/report-index?offset=abc',
      owner: 'Identity & Billing API Team',
      discoveredDate: '2026-11-24',
      targetClosureDate: '2027-01-12',
      likelihood: 'Low',
      businessImpact: 'Minor',
      summary:
        'A deprecated v1 sandbox endpoint returned full runtime stack traces including internal file paths and library version numbers when supplied with non-numeric pagination parameters.',
      technicalDetails:
        'The global production-safe error handler was mounted prior to the legacy router mount point, allowing unhandled parsing exceptions inside `/api/v1/legacy/*` to fall back to framework default verbose error output.',
      impactDescription:
        'Internal module layout, runtime dependency versions, and path structures lower reconnaissance effort when chaining future attacks.',
      safeEvidenceRequest: `GET /api/v1/legacy/report-index?offset=invalid HTTP/1.1
Host: api-gateway.lab.example`,
      safeEvidenceResponse: `HTTP/1.1 500 Internal Server Error
Content-Type: text/plain

TypeError: Invalid offset parameter
    at parseOffset (/srv/app/[REDACTED_PATH]/legacyController.js:42:11)
    at Layer.handle [as handle_request] (...)`,
      sanitizationNote:
        'Absolute deployment path segment removed from sanitized evidence excerpt.',
      remediationProposal:
        'Decommission the deprecated v1 endpoint or move the centralized sanitized error-handling middleware to the end of the Express stack returning a generic correlation ID only.',
      remediationSteps: [
        'Validate `offset` and `limit` query parameters using strict positive integer schema parsing.',
        'Mount centralized error handler after all route groups.',
        'Return `{ "error": "Unexpected error", "requestId": "..." }` to clients while logging full trace server-side.',
      ],
      codeFile: 'src/app.ts',
      codeLanguage: 'typescript',
      diffLines: [
        { type: 'context', content: 'app.use("/api/v2", v2Router);' },
        { type: 'removed', content: 'app.use(safeErrorHandler); // Mounted before legacy router' },
        { type: 'context', content: 'app.use("/api/v1/legacy", legacyRouter);' },
        { type: 'added', content: 'app.use(safeErrorHandler); // Must register after all routes' },
      ],
      retestHistory: [],
    },
    {
      id: 'LAB-07',
      title: 'Self-Signed Internal TLS Leaf Certificate on Isolated Mock Upstream',
      severity: 'Low',
      cvssVector: { ...v7 },
      cvssScore: calculateCvssBaseScore(v7),
      status: 'Risk Accepted',
      category: 'OWASP A02:2021 · Cryptographic Failures',
      reference: 'CWE-295 / ASVS V9.1.1',
      affectedAsset: 'Audit Log Search Service',
      endpoint: 'Internal mTLS Hop (203.0.113.20:8443)',
      owner: 'Platform Infrastructure Team',
      discoveredDate: '2026-11-25',
      targetClosureDate: '2027-02-15',
      likelihood: 'Low',
      businessImpact: 'Minor',
      summary:
        'An isolated mock syslog relay inside the non-production lab subnet used a 90-day self-signed certificate outside the corporate internal CA trust store.',
      technicalDetails:
        'Observed strictly on an internal lab-only loopback segment with no external exposure and zero real customer traffic.',
      impactDescription:
        'Self-signed certificates increase operational error risk if verification is bypassed during testing rather than provisioning proper internal CA certificates.',
      safeEvidenceRequest: `openssl s_client -connect 203.0.113.20:8443 -brief`,
      safeEvidenceResponse: `Verification error: self signed certificate
CN = mock-relay-internal.lab.example (lab-only fixture)
Expires: 2027-02-20`,
      sanitizationNote:
        'Public fingerprint and lab certificate serial redacted.',
      remediationProposal:
        'Enroll the internal relay into the automated ACME / internal PKI issuer prior to migrating any staging workload toward pre-production.',
      remediationSteps: [
        'Provision short-lived internal CA certificates via automated cert-manager pipeline.',
        'Remove manual certificate trust bypass flags from lab test runners.',
      ],
      codeFile: 'infra/lab/relay-cert-policy.yaml',
      codeLanguage: 'yaml',
      diffLines: [
        { type: 'removed', content: 'issuerRef: selfsigned-lab-issuer' },
        { type: 'added', content: 'issuerRef: northstar-internal-ca-issuer' },
        { type: 'added', content: 'duration: 720h' },
        { type: 'added', content: 'renewBefore: 168h' },
      ],
      retestHistory: [],
    },
  ],
};
