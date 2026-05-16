import {
  FRAIS_DTC_HEBDO_PERCENT, FRAIS_ORGA_HEBDO_PERCENT,
  FRAIS_MOMO_HEBDO_PERCENT, FRAIS_GAS_HEBDO_PERCENT,
  FRAIS_DTC_MENSUEL_PERCENT, FRAIS_ORGA_MENSUEL_PERCENT,
  SCORE_FIABILITE_DEFAULT, SCORE_FIABILITE_PENALITE, SCORE_FIABILITE_MIN,
} from '../src/config/constants';

// Calcul frais hebdomadaire
const calculerFraisHebdo = (cagnotte: number) => {
  const dtc = (cagnotte * FRAIS_DTC_HEBDO_PERCENT) / 100;
  const orga = (cagnotte * FRAIS_ORGA_HEBDO_PERCENT) / 100;
  const momo = (cagnotte * FRAIS_MOMO_HEBDO_PERCENT) / 100;
  const gas = (cagnotte * FRAIS_GAS_HEBDO_PERCENT) / 100;
  const beneficiaire = cagnotte - dtc - orga - momo - gas;
  return { dtc, orga, momo, gas, beneficiaire };
};

// Calcul frais mensuel (règle N-1)
const calculerFraisMensuel = (montantCotisation: number, nombreMembres: number) => {
  const N = nombreMembres;
  const cotJour = montantCotisation / N;
  const cagnotteNette = cotJour * (N - 1) * N;
  const revenu1Jour = cotJour * N;
  const dtc = (revenu1Jour * FRAIS_DTC_MENSUEL_PERCENT) / 100;
  const orga = (revenu1Jour * FRAIS_ORGA_MENSUEL_PERCENT) / 100;
  return { cagnotteNette, revenu1Jour, dtc, orga };
};

// Score fiabilité
const calculerScore = (nombrePenalites: number): number =>
  Math.max(SCORE_FIABILITE_MIN, SCORE_FIABILITE_DEFAULT - nombrePenalites * SCORE_FIABILITE_PENALITE);

describe('Calcul frais hebdomadaire', () => {
  it('should calculate correct fees for 100000 FCFA cagnotte', () => {
    const { dtc, orga, momo, gas, beneficiaire } = calculerFraisHebdo(100000);
    expect(dtc).toBe(1000);   // 1%
    expect(orga).toBe(1000);  // 1%
    expect(momo).toBe(1500);  // 1.5%
    expect(gas).toBe(500);    // 0.5%
    expect(beneficiaire).toBe(96000); // 96%
    expect(dtc + orga + momo + gas + beneficiaire).toBe(100000);
  });

  it('total fees should be 4%', () => {
    const cagnotte = 50000;
    const { dtc, orga, momo, gas } = calculerFraisHebdo(cagnotte);
    const totalFees = dtc + orga + momo + gas;
    expect(totalFees).toBe(cagnotte * 0.04);
  });
});

describe('Calcul frais mensuel (règle N-1)', () => {
  it('should apply N-1 rule correctly for 5 members', () => {
    const { cagnotteNette, revenu1Jour, dtc, orga } = calculerFraisMensuel(10000, 5);
    expect(revenu1Jour).toBe(10000); // cotJour * N = (10000/5) * 5
    expect(dtc).toBe(4500);  // 45% of revenu1Jour
    expect(orga).toBe(5500); // 55% of revenu1Jour
    expect(dtc + orga).toBe(revenu1Jour);
  });
});

describe('Score de fiabilité', () => {
  it('should start at 100', () => {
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

  it('should reach 0 after 7 penalties', () => {
    expect(calculerScore(7)).toBe(0); // 100 - 7*15 = 100 - 105 = -5 → 0
  });
});
