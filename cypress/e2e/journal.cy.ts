describe('Daily Journal E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    // Pre-populate onboarding to skip to dashboard/journal
    const profile = {
      id: 'd9b3e150-13f6-491c-b26a-115fef56f2f2',
      name: 'Rohan',
      exams: [{ examId: 'neet_ug', examName: 'NEET', examDate: '2026-10-10', category: 'medical' }],
      pssScore: 18,
      stressFingerprint: {
        primaryTrigger: 'Mocks',
        peakStressWindow: '8 PM',
        stressStyle: 'mixed',
        recoverySpeed: 'medium',
        burnoutRisk: 50,
        generatedAt: new Date().toISOString()
      },
      level: 1,
      xp: 100,
      badges: [],
      streakDays: 1,
      streakShields: 0,
      lastCheckIn: new Date().toISOString().split('T')[0],
      onboardingComplete: true
    };
    localStorage.setItem('neuronest_user_profile', JSON.stringify(profile));
    cy.visit('/journal');
  });

  it('allows user to log a journal entry and view analysis', () => {
    cy.get('textarea').type('I am feeling so stressed about the biology test tomorrow. I feel like I might fail the mocks.');
    
    // Slide values (standard sliders, we can click or use default values)
    cy.get('button').contains('Analyze Entry').click();
    
    // Check if the AI response highlights cognitive distortion reframes, triggers, or affirmations
    cy.contains('Analysis').should('be.visible');
    cy.contains('Reframed Perspective').should('be.visible');
  });
});
