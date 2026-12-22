import { CvssVector, Severity } from '../types/report';

const AV_WEIGHT: Record<CvssVector['av'], number> = {
  N: 0.85,
  A: 0.62,
  L: 0.55,
  P: 0.2,
};

const AC_WEIGHT: Record<CvssVector['ac'], number> = {
  L: 0.77,
  H: 0.44,
};

const PR_UNCHANGED: Record<CvssVector['pr'], number> = {
  N: 0.85,
  L: 0.62,
  H: 0.27,
};

const PR_CHANGED: Record<CvssVector['pr'], number> = {
  N: 0.85,
  L: 0.68,
  H: 0.5,
};

const UI_WEIGHT: Record<CvssVector['ui'], number> = {
  N: 0.85,
  R: 0.62,
};

const CIA_WEIGHT: Record<CvssVector['c'], number> = {
  N: 0,
  L: 0.22,
  H: 0.56,
};

/** Official FIRST.org CVSS v3.1 Roundup function */
function roundUp(input: number): number {
  const intInput = Math.round(input * 100000);
  if (intInput % 10000 === 0) {
    return intInput / 100000;
  }
  return (Math.floor(intInput / 10000) + 1) / 10;
}

export function calculateCvssBaseScore(vector: CvssVector): number {
  const iss =
    1 -
    (1 - CIA_WEIGHT[vector.c]) *
      (1 - CIA_WEIGHT[vector.i]) *
      (1 - CIA_WEIGHT[vector.a]);

  if (iss <= 0) {
    return 0;
  }

  const impact =
    vector.s === 'U'
      ? 6.42 * iss
      : 7.52 * (iss - 0.029) - 3.25 * Math.pow(iss - 0.02, 15);

  const prWeight =
    vector.s === 'U' ? PR_UNCHANGED[vector.pr] : PR_CHANGED[vector.pr];

  const exploitability =
    8.22 *
    AV_WEIGHT[vector.av] *
    AC_WEIGHT[vector.ac] *
    prWeight *
    UI_WEIGHT[vector.ui];

  if (impact <= 0) {
    return 0;
  }

  const raw =
    vector.s === 'U'
      ? Math.min(impact + exploitability, 10)
      : Math.min(1.08 * (impact + exploitability), 10);

  return roundUp(raw);
}

export function severityFromScore(score: number): Severity {
  if (score >= 9.0) return 'Critical';
  if (score >= 7.0) return 'High';
  if (score >= 4.0) return 'Medium';
  if (score >= 0.1) return 'Low';
  return 'Informational';
}

export function formatCvssVector(vector: CvssVector): string {
  return `CVSS:3.1/AV:${vector.av}/AC:${vector.ac}/PR:${vector.pr}/UI:${vector.ui}/S:${vector.s}/C:${vector.c}/I:${vector.i}/A:${vector.a}`;
}
