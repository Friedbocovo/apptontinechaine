export const formatCFA = (montant: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XOF',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(montant);
};

export const parseCFA = (str: string): number => {
  return parseInt(str.replace(/[^0-9]/g, ''), 10) || 0;
};
