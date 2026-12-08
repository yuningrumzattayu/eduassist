const RULES = Object.freeze({
  version: '1.0',
  income: [[500000n, 40], [1000000n, 30], [1500000n, 20]],
  incomeAbove: 10,
  dependents: [[4, 25], [3, 20], [2, 15], [0, 5]],
  employment: { UNEMPLOYED: 20, INFORMAL: 15, PERMANENT: 5 },
  housing: { TEMPORARY: 15, RENT: 10, OWNED: 5 },
  priorities: [[75, 'HIGH'], [50, 'MEDIUM'], [0, 'LOW']],
});

function priorityFor(totalScore) {
  if (!Number.isInteger(totalScore) || totalScore < 0 || totalScore > 100) throw new Error('Total skor tidak valid');
  return RULES.priorities.find(([minimum]) => totalScore >= minimum)[1];
}

function calculateScore(input) {
  const { monthlyIncome, familyMembers, dependents, employmentStatus, housingStatus } = input || {};
  const incomeIsString = typeof monthlyIncome === 'string' && /^[0-9]+$/.test(monthlyIncome);
  const incomeIsNumber = typeof monthlyIncome === 'number' && Number.isSafeInteger(monthlyIncome) && monthlyIncome >= 0;
  const incomeIsBigInt = typeof monthlyIncome === 'bigint' && monthlyIncome >= 0n;
  if ((!incomeIsString && !incomeIsNumber && !incomeIsBigInt) ||
      !Number.isSafeInteger(familyMembers) || familyMembers < 1 || familyMembers > 2147483647 ||
      !Number.isSafeInteger(dependents) || dependents < 0 || dependents >= familyMembers ||
      !Object.hasOwn(RULES.employment, employmentStatus) || !Object.hasOwn(RULES.housing, housingStatus)) {
    throw new Error('Data ekonomi tidak valid untuk penilaian');
  }
  const income = BigInt(monthlyIncome);
  if (income > 9223372036854775807n) throw new Error('Pendapatan melebihi batas BIGINT');
  const incomeBand = RULES.income.find(([limit]) => income <= limit * BigInt(familyMembers));
  const incomeScore = incomeBand ? incomeBand[1] : RULES.incomeAbove;
  const dependentScore = RULES.dependents.find(([minimum]) => dependents >= minimum)[1];
  const employmentScore = RULES.employment[employmentStatus];
  const housingScore = RULES.housing[housingStatus];
  const totalScore = incomeScore + dependentScore + employmentScore + housingScore;
  return { incomeScore, dependentScore, employmentScore, housingScore, totalScore,
    scoringVersion: RULES.version, priority: priorityFor(totalScore) };
}

module.exports = { RULES, calculateScore, priorityFor };
