import { calculerScore, getScoreLabel } from '../utils/reliabilityScore';

describe('calculerScore', () => {
  it('should return 100 with 0 penalties', () => {
    expect(calculerScore(0)).toBe(100);
  });

  it('should decrease by 15 per penalty', () => {
    expect(calculerScore(1)).toBe(85);
    expect(calculerScore(2)).toBe(70);
    expect(calculerScore(3)).toBe(55);
  });

  it('should not go below 0', () => {
    expect(calculerScore(10)).toBe(0);
    expect(calculerScore(100)).toBe(0);
  });
});

describe('getScoreLabel', () => {
  it('should return success for score >= 80', () => {
    expect(getScoreLabel(100).variant).toBe('success');
    expect(getScoreLabel(80).variant).toBe('success');
  });

  it('should return warning for score 50-79', () => {
    expect(getScoreLabel(79).variant).toBe('warning');
    expect(getScoreLabel(50).variant).toBe('warning');
  });

  it('should return danger for score < 50', () => {
    expect(getScoreLabel(49).variant).toBe('danger');
    expect(getScoreLabel(0).variant).toBe('danger');
  });
});
