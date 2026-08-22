import { ClassifiedPayload, PayloadType } from './types';

/**
 * Classify a scanned string into one of the payload types the plan enumerates
 * (§5) and choose the primary action to offer. Detection order matters:
 * the more specific prefixes are checked before the generic URL/text fallback.
 */

/** Parse a `KEY:val;KEY2:val2;` style body (Wi-Fi, MECARD) into fields. */
function parseSemicolonFields(body: string): Record<string, string> {
  const out: Record<string, string> = {};
  // Split on unescaped semicolons.
  const parts = body.split(/(?<!\\);/);
  for (const part of parts) {
    const idx = part.indexOf(':');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const value = part
        .slice(idx + 1)
        .replace(/\\([\\;,:"])/g, '$1')
        .trim();
      if (key) out[key] = value;
    }
  }
  return out;
}

/** Parse the small subset of vCard lines we surface. */
function parseVCard(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).split(';')[0].toUpperCase();
    const value = line.slice(idx + 1).trim();
    if (key === 'FN' && value) out.name = value;
    if (key === 'TEL' && !out.phone) out.phone = value;
    if (key === 'EMAIL' && !out.email) out.email = value;
    if (key === 'ORG' && !out.org) out.org = value;
  }
  return out;
}

function parseVEvent(raw: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    const key = line.slice(0, idx).split(';')[0].toUpperCase();
    const value = line.slice(idx + 1).trim();
    if (key === 'SUMMARY') out.title = value;
    if (key === 'DTSTART') out.start = value;
    if (key === 'DTEND') out.end = value;
    if (key === 'LOCATION') out.location = value;
  }
  return out;
}

/**
 * Heuristic for payment payloads (plan §5): EMVCo merchant-presented QR
 * strings begin with "000201" (payload-format indicator tag 00, length 02,
 * value 01). bKash-style and other regional formats often carry the token in
 * the body. We only detect and show parsed fields — never auto-open a flow.
 */
function looksLikePayment(raw: string): boolean {
  if (/^000201/.test(raw)) return true;
  return /\b(bkash|nagad|rocket|upi|emvco|payment)\b/i.test(raw);
}

function isProbablyUrl(raw: string): boolean {
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) return true;
  // Bare domain like example.com/path with no scheme.
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(raw);
}

export function classifyPayload(input: string): ClassifiedPayload {
  const raw = input;
  const trimmed = input.trim();
  const lower = trimmed.toLowerCase();

  const make = (
    type: PayloadType,
    primaryAction: string,
    fields: Record<string, string> = {},
  ): ClassifiedPayload => ({ type, raw, primaryAction, fields });

  if (lower.startsWith('wifi:')) {
    const f = parseSemicolonFields(trimmed.slice(5));
    return make('wifi', 'Copy password / join network', {
      ssid: f.S ?? '',
      security: f.T ?? '',
      password: f.P ?? '',
      hidden: f.H ?? '',
    });
  }

  if (lower.startsWith('begin:vcard') || lower.startsWith('mecard:')) {
    const fields = lower.startsWith('mecard:')
      ? parseSemicolonFields(trimmed.slice(7))
      : parseVCard(trimmed);
    return make('vcard', 'Add to contacts', fields);
  }

  if (/begin:vevent/i.test(trimmed)) {
    return make('calendar', 'Add to calendar', parseVEvent(trimmed));
  }

  if (lower.startsWith('geo:')) {
    const [coords] = trimmed.slice(4).split('?');
    const [lat = '', lng = ''] = coords.split(',');
    return make('geo', 'Open in maps', { lat, lng });
  }

  if (lower.startsWith('tel:')) {
    return make('phone', 'Call', { number: trimmed.slice(4) });
  }

  if (lower.startsWith('smsto:') || lower.startsWith('sms:')) {
    const body = trimmed.replace(/^smsto:|^sms:/i, '');
    const [number = '', message = ''] = body.split(':');
    return make('sms', 'Compose message', { number, message });
  }

  if (looksLikePayment(trimmed)) {
    return make('payment', 'Show payment details', { data: trimmed });
  }

  if (isProbablyUrl(trimmed)) {
    return make('url', 'Open in browser', { url: trimmed });
  }

  return make('text', 'Copy, share, or search', { text: raw });
}
