/**
 * Payload classification types (plan §5).
 *
 * A scanner that returns a raw string is only half a product. The result
 * screen classifies the payload and presents the obvious action first, with
 * the raw text always visible underneath.
 */

export type PayloadType =
  | 'url'
  | 'wifi'
  | 'vcard'
  | 'calendar'
  | 'geo'
  | 'phone'
  | 'sms'
  | 'payment'
  | 'text';

export interface ClassifiedPayload {
  type: PayloadType;
  /** The original scanned string, always preserved. */
  raw: string;
  /** Human label for the primary action offered (plan §5 table). */
  primaryAction: string;
  /**
   * Structured fields extracted for the type, when applicable. Kept loose on
   * purpose — each type populates the subset that is meaningful to it.
   */
  fields: Record<string, string>;
}
