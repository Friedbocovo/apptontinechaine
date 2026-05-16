describe('Flow paiement cotisation simulation', () => {
  it('should show payment options', () => {
    cy.visit('/membre/tontine/test-id/payer');
    cy.contains('Simuler MTN MoMo').should('exist');
    cy.contains('Simuler Moov Money').should('exist');
  });
});
