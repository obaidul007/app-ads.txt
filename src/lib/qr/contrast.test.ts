import { checkContrast, parseHexColor, MIN_CONTRAST_RATIO } from './contrast';

describe('parseHexColor', () => {
  it('parses 6-digit hex', () => {
    expect(parseHexColor('#2f6df6')).toEqual({ r: 0x2f, g: 0x6d, b: 0xf6 });
  });

  it('parses 3-digit shorthand', () => {
    expect(parseHexColor('#000')).toEqual({ r: 0, g: 0, b: 0 });
  });

  it('tolerates a missing hash', () => {
    expect(parseHexColor('ffffff')).toEqual({ r: 255, g: 255, b: 255 });
  });

  it('rejects invalid input', () => {
    expect(parseHexColor('nope')).toBeNull();
    expect(parseHexColor('#12')).toBeNull();
  });
});

describe('checkContrast', () => {
  it('passes black on white', () => {
    const r = checkContrast('#000000', '#ffffff');
    expect(r.ok).toBe(true);
    expect(r.warning).toBeNull();
    expect(r.ratio).toBeGreaterThanOrEqual(MIN_CONTRAST_RATIO);
    expect(r.darkOnLight).toBe(true);
  });

  it('warns on a low-contrast pair', () => {
    const r = checkContrast('#bbbbbb', '#ffffff');
    expect(r.ok).toBe(false);
    expect(r.warning).toMatch(/may not scan/i);
  });

  it('warns on light-on-dark even when the ratio is high', () => {
    const r = checkContrast('#ffffff', '#000000');
    expect(r.darkOnLight).toBe(false);
    expect(r.ok).toBe(false);
  });

  it('stays quiet while a hex value is half-typed', () => {
    const r = checkContrast('#12', '#ffffff');
    expect(r.ok).toBe(true);
    expect(r.warning).toBeNull();
  });
});
