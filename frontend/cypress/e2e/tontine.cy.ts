describe('Flow creation tontine', () => {
  beforeEach(() => {
    // Simuler utilisateur connecte
    cy.window().then(win => {
      win.sessionStorage.setItem('accessToken', 'fake-token');
    });
  });

  it('should navigate through 5 creation steps', () => {
    cy.visit('/organisateur/creer/regles');
    cy.get('input[placeholder*="Tontine"]').type('Ma Tontine Test');
    cy.get('input[type="number"]').first().type('5000');
    cy.contains('Suivant').click();

    cy.url().should('include', '/penalites');
    cy.contains('Suivant').click();

    cy.url().should('include', '/membres');
    cy.contains('Suivant').click();

    cy.url().should('include', '/ordre');
    cy.contains('Suivant').click();

    cy.url().should('include', '/autorites');
    cy.contains('Voir le resume').click();

    cy.url().should('include', '/confirmation');
    cy.contains('Creer la tontine').should('exist');
  });
});
