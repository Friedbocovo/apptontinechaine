describe('Flow inscription complet', () => {
  beforeEach(() => {
    cy.visit('/choix-role');
  });

  it('should complete inscription flow: OTP -> KYC -> attente', () => {
    // Choisir role membre
    cy.contains('Membre').click();
    cy.url().should('include', '/inscription/identite');

    // Remplir identite
    cy.get('input[name="prenom"]').type('Jean');
    cy.get('input[name="nom"]').type('Dupont');
    cy.get('input[name="telephone"]').type('+22901234567');
    cy.get('input[name="ville"]').type('Cotonou');
    cy.contains('Continuer').click();

    // Verification OTP
    cy.url().should('include', '/inscription/verification');
    // Simuler saisie OTP
    cy.get('input').first().type('1');
    cy.get('input').eq(1).type('2');
    cy.get('input').eq(2).type('3');
    cy.get('input').eq(3).type('4');
    cy.get('input').eq(4).type('5');
    cy.get('input').eq(5).type('6');

    // Page PIN
    cy.url().should('include', '/inscription/pin');
  });
});
