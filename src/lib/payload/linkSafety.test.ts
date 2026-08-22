import { assessLink } from './linkSafety';

describe('assessLink', () => {
  it('extracts the host and stays quiet for a clean https link', () => {
    const s = assessLink('https://example.com/login');
    expect(s.host).toBe('example.com');
    expect(s.warnings).toHaveLength(0);
  });

  it('adds https and extracts host for a scheme-less URL', () => {
    expect(assessLink('example.com/path').host).toBe('example.com');
  });

  it('flags punycode hosts', () => {
    const s = assessLink('https://xn--80ak6aa92e.com');
    expect(s.isPunycode).toBe(true);
    expect(s.warnings.join(' ')).toMatch(/punycode/i);
  });

  it('flags a mixed-script lookalike domain', () => {
    // "аpple.com" — the leading 'а' is Cyrillic U+0430.
    const s = assessLink('https://аpple.com');
    expect(s.hasLookalikes).toBe(true);
    expect(s.warnings.join(' ')).toMatch(/imitate/i);
  });

  it('flags an unusual scheme', () => {
    const s = assessLink('javascript://alert(1)');
    expect(s.unusualScheme).toBe(true);
  });
});
