describe('Flow rejoindre tontine', () => {
  it('should search tontine by code', () => {
    cy.visit('/membre/rejoindre');
    cy.get('input[placeholder*="TC-"]').type('TC-TEST1');
    cy.contains('Rechercher').click();
  });
});
