export const calculerScore = (nombrePenalites: number): number => {
  return Math.max(0, 100 - nombrePenalites * 15);
};

export const getScoreLabel = (score: number) => {
  if (score >= 80) return { label: 'Excellent payeur', color: '#1B5E4B', variant: 'success' as const };
  if (score >= 50) return { label: 'Payeur moyen', color: '#F5A623', variant: 'warning' as const };
  return { label: 'Payeur en risque', color: '#D94F3D', variant: 'danger' as const };
};
