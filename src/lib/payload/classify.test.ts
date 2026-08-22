import { classifyPayload } from './classify';

describe('classifyPayload', () => {
  it('classifies a URL and offers to open it', () => {
    const p = classifyPayload('https://example.com/path');
    expect(p.type).toBe('url');
    expect(p.primaryAction).toMatch(/open/i);
    expect(p.fields.url).toBe('https://example.com/path');
  });

  it('classifies a bare domain as a URL', () => {
    expect(classifyPayload('example.com').type).toBe('url');
  });

  it('parses a Wi-Fi payload into fields', () => {
    const p = classifyPayload('WIFI:S:HomeNet;T:WPA;P:s3cret;;');
    expect(p.type).toBe('wifi');
    expect(p.fields.ssid).toBe('HomeNet');
    expect(p.fields.password).toBe('s3cret');
  });

  it('classifies a vCard as a contact', () => {
    const p = classifyPayload('BEGIN:VCARD\nVERSION:3.0\nFN:Ada Lovelace\nTEL:+441234\nEND:VCARD');
    expect(p.type).toBe('vcard');
    expect(p.fields.name).toBe('Ada Lovelace');
    expect(p.fields.phone).toBe('+441234');
  });

  it('classifies a calendar event', () => {
    const p = classifyPayload('BEGIN:VEVENT\nSUMMARY:Launch\nDTSTART:20260901T090000Z\nEND:VEVENT');
    expect(p.type).toBe('calendar');
    expect(p.fields.title).toBe('Launch');
  });

  it('classifies a geo point', () => {
    const p = classifyPayload('geo:23.8103,90.4125');
    expect(p.type).toBe('geo');
    expect(p.fields.lat).toBe('23.8103');
    expect(p.fields.lng).toBe('90.4125');
  });

  it('classifies phone and SMS', () => {
    expect(classifyPayload('tel:+8801700000000').type).toBe('phone');
    const sms = classifyPayload('smsto:+8801700000000:Hi there');
    expect(sms.type).toBe('sms');
    expect(sms.fields.message).toBe('Hi there');
  });

  it('detects an EMVCo payment string without auto-acting', () => {
    const p = classifyPayload('00020101021229...');
    expect(p.type).toBe('payment');
    expect(p.primaryAction).not.toMatch(/pay now/i);
  });

  it('falls back to plain text', () => {
    const p = classifyPayload('just some notes');
    expect(p.type).toBe('text');
  });

  it('preserves the raw string for every type', () => {
    const raw = 'WIFI:S:Net;;';
    expect(classifyPayload(raw).raw).toBe(raw);
  });
});
