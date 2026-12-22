export type Severity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';

export type FindingStatus =
  | 'Open'
  | 'In Remediation'
  | 'Pending Retest'
  | 'Verified Closed'
  | 'Risk Accepted';

export interface CvssVector {
  av: 'N' | 'A' | 'L' | 'P';
  ac: 'L' | 'H';
  pr: 'N' | 'L' | 'H';
  ui: 'N' | 'R';
  s: 'U' | 'C';
  c: 'N' | 'L' | 'H';
  i: 'N' | 'L' | 'H';
  a: 'N' | 'L' | 'H';
}

export interface RemediationDiffLine {
  type: 'context' | 'removed' | 'added';
  content: string;
}

export interface RetestAttempt {
  id: string;
  date: string;
  assessor: string;
  environment: string;
  outcome: 'Passed' | 'Failed' | 'Inconclusive';
  method: string;
  evidenceSnippet: string;
  notes: string;
}

export interface Finding {
  id: string;
  title: string;
  severity: Severity;
  cvssVector: CvssVector;
  cvssScore: number;
  status: FindingStatus;
  category: string;
  reference: string;
  affectedAsset: string;
  endpoint: string;
  owner: string;
  discoveredDate: string;
  targetClosureDate: string;
  closedDate?: string;
  likelihood: 'High' | 'Medium' | 'Low';
  businessImpact: 'Severe' | 'Significant' | 'Moderate' | 'Minor';
  summary: string;
  technicalDetails: string;
  impactDescription: string;
  safeEvidenceRequest: string;
  safeEvidenceResponse: string;
  sanitizationNote: string;
  remediationProposal: string;
  remediationSteps: string[];
  codeFile: string;
  codeLanguage: string;
  diffLines: RemediationDiffLine[];
  retestHistory: RetestAttempt[];
}

export interface ScopeItem {
  id: string;
  assetName: string;
  hostname: string;
  ipRange: string;
  environment: string;
  testingType: string;
  status: 'In Scope' | 'Out of Scope';
}

export interface MethodologyPhase {
  number: string;
  title: string;
  duration: string;
  standards: string;
  objective: string;
  activities: string[];
  deliverable: string;
}

export interface ReportMetadata {
  engagementId: string;
  title: string;
  subtitle: string;
  clientOrganization: string;
  environmentName: string;
  classification: string;
  reportVersion: string;
  initialTestWindow: string;
  remediationWindow: string;
  retestWindow: string;
  publishedDate: string;
  leadAssessor: string;
  leadAssessorRole: string;
  engineeringLead: string;
  engineeringLeadRole: string;
  authorizationRef: string;
  executiveSummaryLead: string;
  executiveSummaryBody: string[];
  strategicTakeaways: string[];
  limitations: string[];
}

export interface ReportState {
  metadata: ReportMetadata;
  scope: ScopeItem[];
  methodology: MethodologyPhase[];
  findings: Finding[];
  lastUpdated: string;
}

export type ActiveSection =
  | 'summary'
  | 'methodology'
  | 'findings'
  | 'remediation'
  | 'retest';
