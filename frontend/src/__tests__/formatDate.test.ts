import { formatDate, formatDateShort, countdown } from '../utils/formatDate';

describe('formatDate', () => {
  it('should format a date in French', () => {
    const date = new Date('2024-01-15');
    const result = formatDate(date);
    expect(result).toContain('2024');
    expect(result).toContain('15');
  });

  it('should handle string dates', () => {
    const result = formatDate('2024-06-01');
    expect(result).toBeDefined();
    expect(typeof result).toBe('string');
  });
});

describe('formatDateShort', () => {
  it('should format as DD/MM/YYYY', () => {
    const result = formatDateShort('2024-01-15');
    expect(result).toContain('15');
    expect(result).toContain('01');
    expect(result).toContain('2024');
  });
});

describe('countdown', () => {
  it('should return "Expiré" for past dates', () => {
    const past = new Date(Date.now() - 86400000);
    expect(countdown(past)).toBe('Expiré');
  });

  it('should return days and hours for future dates', () => {
    const future = new Date(Date.now() + 2 * 86400000 + 3600000);
    const result = countdown(future);
    expect(result).toContain('j');
  });
});
