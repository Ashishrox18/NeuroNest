describe('Philosophy Recover E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    const profile = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      name: 'Rohan',
      exams: [{ examId: 'neet_ug', examName: 'NEET', examDate: '2026-10-10', category: 'medical' }],
      pssScore: 24,
      stressFingerprint: {
        primaryTrigger: 'Mocks',
        peakStressWindow: '8 PM',
        stressStyle: 'mixed',
        recoverySpeed: 'medium',
        burnoutRisk: 50,
        generatedAt: new Date().toISOString()
      },
      level: 4, // Higher level to unlock Kaizen/Stoic cards
      xp: 2600,
      badges: [],
      streakDays: 3,
      streakShields: 1,
      lastCheckIn: new Date().toISOString().split('T')[0],
      onboardingComplete: true
    };
    localStorage.setItem('neuronest_user_profile', JSON.stringify(profile));
    cy.visit('/recover');
  });

  it('displays active frameworks and comeback stories library', () => {
    cy.contains('Wellness Recover Studio').should('be.visible');
    
    // Check level gating - should show frameworks
    cy.contains('Kaizen').should('be.visible');
    cy.contains('Stoic').should('be.visible');
    
    // Choose a category filter
    cy.contains('Medical').click();
  });
});
