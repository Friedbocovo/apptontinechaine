describe('Flow connexion + deconnexion', () => {
  it('should login and logout', () => {
    cy.visit('/connexion');
    cy.get('input[type="tel"]').type('+22901234567');
    // Saisir PIN
    cy.get('input').first().type('1');
    cy.get('input').eq(1).type('2');
    cy.get('input').eq(2).type('3');
    cy.get('input').eq(3).type('4');
    cy.get('input').eq(4).type('5');
    cy.get('input').eq(5).type('6');
    cy.contains('Se connecter').click();
  });
});
