import test from 'node:test';
import assert from 'node:assert/strict';
import {
  simulateUpliftQuadrants,
  solveLagrangianBudget,
  findOptimalLambdaForBudget,
  computeIncentiveElasticity,
  simulateTwoSidedAB,
  computeReadingProgress,
  shouldRenderBlockForDepth,
  gradeCheckpoint,
} from './strategyMath';

test('Fission Uplift strategy avoids sleeping dogs and achieves higher ROI than Response targeting', () => {
  const result = simulateUpliftQuadrants({
    rewardAmount: 18,
    requiredNewUsers: 3,
    newUserLtv: 45,
    budgetCount: 300,
    sensitivityBoost: 1.0,
  });

  assert.equal(
    result.quadrants.persuadables +
      result.quadrants.sureThings +
      result.quadrants.lostCauses +
      result.quadrants.sleepingDogs,
    1000
  );
  assert.equal(result.upliftStrategy.sleepingDogsHurt, 0);
  assert.ok(
    result.upliftStrategy.incrementalNewUsers >
      result.responseStrategy.incrementalNewUsers
  );
  assert.ok(result.upliftStrategy.roi > result.responseStrategy.roi);
});

test('Lagrangian solver enforces monotonic spend decrease as lambda increases on fission plans', () => {
  const loose = solveLagrangianBudget(1.5, 260);
  const strict = solveLagrangianBudget(6.5, 260);

  assert.ok(loose.totalCost >= strict.totalCost);
  assert.ok(strict.overallRoi >= loose.overallRoi || strict.totalCost === 0);

  const optLambda = findOptimalLambdaForBudget(260);
  const optimalResult = solveLagrangianBudget(optLambda, 260);
  assert.ok(optimalResult.totalCost <= 260);
});

test('Incentive elasticity curve identifies net-value maximizing group reward as interior optimum', () => {
  const res = computeIncentiveElasticity(16, 1.3, 24);
  assert.ok(res.maxNetValue >= res.selectedNetValue);
  assert.ok(res.optimalReward > 8 && res.optimalReward < 40);

  const first = res.curve[0];
  const last = res.curve[res.curve.length - 1];
  assert.ok(last.debiasedCompletedGroups > first.debiasedCompletedGroups);
  assert.ok(last.biasedCompletedGroups > last.debiasedCompletedGroups);
});

test('Two-sided A/B simulator shows social-pool poaching overestimation under high saturation', () => {
  const abundant = simulateTwoSidedAB({ trueLiftPercent: 4, scarcityLevel: 0 });
  const scarce = simulateTwoSidedAB({ trueLiftPercent: 4, scarcityLevel: 0.85 });

  assert.equal(abundant.userSplitObservedDiff, 4);
  assert.ok(scarce.userSplitObservedDiff > scarce.switchbackObservedLift);
  assert.ok(scarce.overestimationFactor > 1.5);
});

test('Reading progress computes deduplicated percentage bounded to 100', () => {
  assert.equal(computeReadingProgress(['ch1', 'ch1', 'ch2'], 10), 20);
  assert.equal(computeReadingProgress(['a', 'b', 'c'], 2), 100);
  assert.equal(computeReadingProgress([], 0), 0);
});

test('Learning curve depth filter separates foundation (Lv1-Lv2) and advanced (Lv3-Lv4)', () => {
  assert.equal(shouldRenderBlockForDepth(1, 'all'), true);
  assert.equal(shouldRenderBlockForDepth(4, 'all'), true);
  assert.equal(shouldRenderBlockForDepth(1, 'foundation'), true);
  assert.equal(shouldRenderBlockForDepth(2, 'foundation'), true);
  assert.equal(shouldRenderBlockForDepth(3, 'foundation'), false);
  assert.equal(shouldRenderBlockForDepth(2, 'advanced'), false);
  assert.equal(shouldRenderBlockForDepth(3, 'advanced'), true);
  assert.equal(shouldRenderBlockForDepth(4, 'advanced'), true);
});

test('Checkpoint grader distinguishes unanswered, wrong, and correct selections', () => {
  assert.deepEqual(gradeCheckpoint(undefined, 1), {
    answered: false,
    isCorrect: false,
  });
  assert.deepEqual(gradeCheckpoint(0, 1), {
    answered: true,
    isCorrect: false,
  });
  assert.deepEqual(gradeCheckpoint(1, 1), {
    answered: true,
    isCorrect: true,
  });
});
