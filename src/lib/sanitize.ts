/**
 * Masks potentially identifying lab hostnames, RFC 5737 test IP addresses,
 * emails, and synthetic token placeholders when Sanitized Share Mode is enabled.
 */
export function sanitizeText(input: string, enabled: boolean): string {
  if (!enabled || !input) return input;

  return input
    // Mask email addresses
    .replace(
      /([a-zA-Z0-9._%+-])([a-zA-Z0-9._%+-]*)(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
      (_m, first: string, _rest: string, domain: string) => `${first}••••${domain.replace(/^@[a-zA-Z0-9-]+/, '@redacted')}`
    )
    // Mask RFC 5737 / IPv4 last two octets
    .replace(
      /\b(\d{1,3}\.\d{1,3})\.(\d{1,3})\.(\d{1,3})\b/g,
      '$1.xxx.xxx'
    )
    // Mask subdomains under .lab.example
    .replace(
      /\b([a-z0-9-]+)\.lab\.example\b/gi,
      'svc-redacted.lab.example'
    )
    // Mask synthetic JWT / bearer-style values
    .replace(
      /(Bearer\s+)[A-Za-z0-9._-]{8,}/g,
      '$1[REDACTED_TOKEN]'
    )
    // Mask synthetic session cookie values
    .replace(
      /(sid_lab=)[A-Za-z0-9._-]{6,}/g,
      '$1[REDACTED_SESSION]'
    )
    // Mask UUIDs partially
    .replace(
      /\b([0-9a-f]{8})-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-([0-9a-f]{12})\b/gi,
      '$1-••••-••••-••••-REDACTED'
    );
}

export function countRedactionMatches(inputs: string[]): number {
  let total = 0;
  const pattern =
    /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b[a-z0-9-]+\.lab\.example\b|Bearer\s+[A-Za-z0-9._-]{8,}|sid_lab=[A-Za-z0-9._-]{6,}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
  for (const text of inputs) {
    const matches = text.match(pattern);
    if (matches) total += matches.length;
  }
  return total;
}
