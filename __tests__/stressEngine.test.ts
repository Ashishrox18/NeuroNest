import {
  calculatePssScore,
  getStressZone,
  getPssPercentile,
  getYerkesDodsonPosition,
  getDaysUntilExam,
  getExamPhase,
  PSS_QUESTIONS
} from '../lib/stressEngine';

describe('stressEngine tests', () => {
  test('calculatePssScore - all zeros (non-reversed questions answered with 0, reversed with 0)', () => {
    // reversed: questions 4, 5, 6, 7, 10
    // If we answer 0 to everything:
    // non-reversed questions (1, 2, 3, 8, 9) = 5 * 0 = 0
    // reversed questions (4, 5, 6, 7, 10) = 5 * (4 - 0) = 20
    const answers: Record<number, number> = {
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0,
      6: 0, 7: 0, 8: 0, 9: 0, 10: 0
    };
    expect(calculatePssScore(answers)).toBe(20);
  });

  test('calculatePssScore - maximum stress (non-reversed questions = 4, reversed questions = 0)', () => {
    const answers: Record<number, number> = {
      1: 4, 2: 4, 3: 4, 4: 0, 5: 0,
      6: 0, 7: 0, 8: 4, 9: 4, 10: 0
    };
    expect(calculatePssScore(answers)).toBe(40);
  });

  test('calculatePssScore - minimum stress (non-reversed questions = 0, reversed questions = 4)', () => {
    const answers: Record<number, number> = {
      1: 0, 2: 0, 3: 0, 4: 4, 5: 4,
      6: 4, 7: 4, 8: 0, 9: 0, 10: 4
    };
    expect(calculatePssScore(answers)).toBe(0);
  });

  test('getStressZone classification', () => {
    expect(getStressZone(5).label).toBe('Low');
    expect(getStressZone(13).label).toBe('Low');
    expect(getStressZone(14).label).toBe('Moderate');
    expect(getStressZone(26).label).toBe('Moderate');
    expect(getStressZone(27).label).toBe('High');
    expect(getStressZone(40).label).toBe('High');
  });

  test('getYerkesDodsonPosition curves', () => {
    const under = getYerkesDodsonPosition(5);
    expect(under.zone).toBe('under-aroused');
    expect(under.performancePotential).toBe(55);

    const optimal = getYerkesDodsonPosition(15);
    expect(optimal.zone).toBe('optimal');
    expect(optimal.performancePotential).toBe(95);

    const over = getYerkesDodsonPosition(30);
    expect(over.zone).toBe('over-aroused');
    expect(over.performancePotential).toBeLessThan(95);
  });

  test('getDaysUntilExam and getExamPhase', () => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 100);
    const dateStr = futureDate.toISOString().split('T')[0];

    const days = getDaysUntilExam(dateStr);
    expect(days).toBeGreaterThanOrEqual(99);

    const phase = getExamPhase(dateStr);
    expect(phase.phase).toBe('foundation');

    const nearDate = new Date();
    nearDate.setDate(nearDate.getDate() + 5);
    const nearDateStr = nearDate.toISOString().split('T')[0];
    expect(getExamPhase(nearDateStr).phase).toBe('game_week');
  });
});
