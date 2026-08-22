import { checkCapacity, utf8ByteLength } from './capacity';

describe('utf8ByteLength', () => {
  it('counts ASCII as one byte each', () => {
    expect(utf8ByteLength('hello')).toBe(5);
  });

  it('counts multibyte UTF-8 (Bangla) correctly', () => {
    // "বাংলা" — each character is 3 bytes in UTF-8.
    expect(utf8ByteLength('বাংলা')).toBe(15);
  });
});

describe('checkCapacity', () => {
  it('reports no message for short content', () => {
    const s = checkCapacity('https://example.com', 'M');
    expect(s.exceeds).toBe(false);
    expect(s.nearLimit).toBe(false);
    expect(s.message).toBeNull();
  });

  it('flags content that exceeds the level capacity', () => {
    const s = checkCapacity('x'.repeat(2000), 'H');
    expect(s.exceeds).toBe(true);
    expect(s.message).toMatch(/too long/i);
  });

  it('has less headroom at higher error correction', () => {
    const l = checkCapacity('x'.repeat(1400), 'L');
    const h = checkCapacity('x'.repeat(1400), 'H');
    expect(l.exceeds).toBe(false);
    expect(h.exceeds).toBe(true);
  });
});
