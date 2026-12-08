const { calculateScore, priorityFor } = require('../services/scoringService');

const base = { monthlyIncome: '1500000', familyMembers: 5, dependents: 3, employmentStatus: 'INFORMAL', housingStatus: 'RENT' };
test('contoh menghasilkan 85', () => {
  expect(calculateScore(base)).toEqual({ incomeScore: 40, dependentScore: 20, employmentScore: 15, housingScore: 10, totalScore: 85, scoringVersion: '1.0', priority: 'HIGH' });
});
test.each([
  ['500000', 40], ['500001', 30], ['1000000', 30], ['1000001', 20],
  ['1500000', 20], ['1500001', 10], ['9223372036854775807', 10],
])('batas pendapatan %s', (income, expected) => {
  expect(calculateScore({ ...base, monthlyIncome: income, familyMembers: 1, dependents: 0 }).incomeScore).toBe(expected);
});
test('pecahan per kapita dibandingkan tanpa pembulatan', () => {
  expect(calculateScore({ ...base, monthlyIncome: '1500001', familyMembers: 3, dependents: 0 }).incomeScore).toBe(30);
});
test.each([[0,5],[1,5],[2,15],[3,20],[4,25],[5,25]])('tanggungan %i', (dependents, score) => {
  expect(calculateScore({ ...base, familyMembers: 6, dependents }).dependentScore).toBe(score);
});
test.each([['UNEMPLOYED',20],['INFORMAL',15],['PERMANENT',5]])('pekerjaan %s', (employmentStatus, score) => {
  expect(calculateScore({ ...base, employmentStatus }).employmentScore).toBe(score);
});
test.each([['TEMPORARY',15],['RENT',10],['OWNED',5]])('tempat tinggal %s', (housingStatus, score) => {
  expect(calculateScore({ ...base, housingStatus }).housingScore).toBe(score);
});
test.each([[0,'LOW'],[49,'LOW'],[50,'MEDIUM'],[74,'MEDIUM'],[75,'HIGH'],[100,'HIGH']])('prioritas %i', (score, priority) => {
  expect(priorityFor(score)).toBe(priority);
});
test('minimum dan maksimum', () => {
  expect(calculateScore({ ...base, monthlyIncome: 2000000, familyMembers: 1, dependents: 0, employmentStatus: 'PERMANENT', housingStatus: 'OWNED' }).totalScore).toBe(25);
  expect(calculateScore({ ...base, monthlyIncome: 0, familyMembers: 5, dependents: 4, employmentStatus: 'UNEMPLOYED', housingStatus: 'TEMPORARY' }).totalScore).toBe(100);
});
test.each([
  { monthlyIncome: -1 }, { monthlyIncome: '1.5' }, { monthlyIncome: 1.2 }, { monthlyIncome: Number.MAX_SAFE_INTEGER + 1 },
  { monthlyIncome: '9223372036854775808' }, { monthlyIncome: null }, { familyMembers: 0 },
  { familyMembers: 3, dependents: 3 }, { dependents: -1 }, { employmentStatus: 'UNKNOWN' }, { housingStatus: 'OWN' },
])('input tidak valid %#', input => {
  expect(() => calculateScore({ ...base, ...input })).toThrow();
});
