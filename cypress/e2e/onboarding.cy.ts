describe('Onboarding Flow E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('completes the entire onboarding flow successfully', () => {
    // Step 1: Welcome & Name & Exam selection
    cy.contains('NeuroNest').should('be.visible');
    cy.get('input[placeholder*="Name"]').type('Aditya Sen');
    
    // Select exam search
    cy.get('#exam-search').type('JEE');
    cy.contains('JEE Main').click();
    
    // Choose a date
    cy.get('input[type="date"]').type('2026-12-01');
    cy.contains('Add').click();
    
    cy.contains('Continue to Assessment').click();

    // Step 2: PSS-10 Assessment (10 questions)
    for (let q = 1; q <= 10; q++) {
      cy.contains('Question').should('be.visible');
      // Select "Sometimes" option (value 2) or any other option button
      cy.get('button').contains('Sometimes').click();
    }

    // Step 3: Synthesis / Fingerprint
    cy.contains('Personalizing NeuroNest').should('be.visible');
    cy.wait(1000); // Simulate API latency
    
    // Let's assert we redirect to Ikigai setup or dashboard eventually
    cy.contains('Ikigai').should('be.visible');
    
    // Fill out Ikigai answers
    cy.get('textarea').first().type('Solving complex math problems');
    cy.get('textarea').eq(1).type('Logical reasoning and calculus');
    cy.get('textarea').eq(2).type('Creating tech solutions for education');
    cy.get('textarea').eq(3).type('Becoming a senior software engineer');
    
    cy.contains('Generate Ikigai').click();
    cy.wait(1000);
    
    cy.contains('Enter Dashboard').click();
    
    // Assert dashboard load
    cy.url().should('include', '/dashboard');
    cy.contains('Aditya Sen').should('be.visible');
  });
});
