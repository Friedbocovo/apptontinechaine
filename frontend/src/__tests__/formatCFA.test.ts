import { formatCFA, parseCFA } from '../utils/formatCFA';

describe('formatCFA', () => {
  it('should format 5000 as FCFA', () => {
    const result = formatCFA(5000);
    expect(result).toContain('5');
    expect(result).toContain('000');
  });

  it('should format 0', () => {
    const result = formatCFA(0);
    expect(result).toBeDefined();
  });

  it('should format large amounts', () => {
    const result = formatCFA(1000000);
    expect(result).toContain('1');
  });
});

describe('parseCFA', () => {
  it('should parse formatted CFA back to number', () => {
    expect(parseCFA('5 000')).toBe(5000);
    expect(parseCFA('1 000 000')).toBe(1000000);
  });

  it('should return 0 for empty string', () => {
    expect(parseCFA('')).toBe(0);
  });
});
