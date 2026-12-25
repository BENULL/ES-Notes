export interface UpliftSimulationInput {
  rewardAmount: number; // Group completion reward R (e.g., 15 RMB)
  requiredNewUsers: number; // Group size threshold K (e.g., 3 new users)
  newUserLtv: number; // Expected LTV per acquired new user (e.g., 45 RMB)
  budgetCount: number; // Max group-starter slots out of 1000 users
  sensitivityBoost: number; // 0.6 to 1.5 multiplier
}

export interface UpliftStrategyMetrics {
  name: string;
  targetedCount: number;
  persuadablesHit: number;
  sureThingsWasted: number;
  sleepingDogsHurt: number;
  incrementalNewUsers: number;
  incrementalGmv: number;
  totalSubsidyCost: number;
  cac: number;
  netProfit: number;
  roi: number;
}

export interface UpliftSimulationResult {
  quadrants: {
    persuadables: number;
    sureThings: number;
    lostCauses: number;
    sleepingDogs: number;
  };
  responseStrategy: UpliftStrategyMetrics;
  upliftStrategy: UpliftStrategyMetrics;
  gmvLiftPercent: number;
}

export function simulateUpliftQuadrants(
  input: UpliftSimulationInput
): UpliftSimulationResult {
  const totalUsers = 1000;
  const {
    rewardAmount,
    requiredNewUsers,
    newUserLtv,
    budgetCount,
    sensitivityBoost,
  } = input;
  const clampedBudget = Math.max(50, Math.min(totalUsers, budgetCount));
  const rewardFactor = Math.min(1.6, Math.max(0.4, rewardAmount / 18));
  const difficultyPenalty = Math.max(0.45, 1.18 - 0.14 * requiredNewUsers);

  const persuadables = Math.round(
    Math.min(
      420,
      230 * sensitivityBoost * (0.65 + 0.35 * rewardFactor) * difficultyPenalty
    )
  );
  const sureThings = Math.round(250 - 15 * (sensitivityBoost - 1));
  const sleepingDogs = Math.round(70 + Math.max(0, requiredNewUsers - 2) * 14);
  const lostCauses = Math.max(
    0,
    totalUsers - persuadables - sureThings - sleepingDogs
  );

  // Response model prioritizes highest historical sharing/activity -> hits Sure Things (organic KOCs/arbitrageurs) first
  const respSure = Math.min(sureThings, clampedBudget);
  const respRemain1 = Math.max(0, clampedBudget - respSure);
  const respPersuadable = Math.min(persuadables, Math.round(respRemain1 * 0.55));
  const respSleeping = Math.min(
    sleepingDogs,
    Math.max(0, clampedBudget - respSure - respPersuadable)
  );

  // Uplift model prioritizes highest incremental tau(X) -> hits Persuadables first
  const upPersuadable = Math.min(persuadables, clampedBudget);
  const upRemain1 = Math.max(0, clampedBudget - upPersuadable);
  const upLost = Math.min(lostCauses, Math.round(upRemain1 * 0.6));
  const upSure = Math.min(
    sureThings,
    Math.max(0, clampedBudget - upPersuadable - upLost)
  );

  const buildMetrics = (
    name: string,
    pHit: number,
    sWasted: number,
    dogHurt: number
  ): UpliftStrategyMetrics => {
    const completionRate = Math.min(
      0.78,
      0.46 * rewardFactor * difficultyPenalty
    );
    const completedByPersuadables = pHit * completionRate;
    const completedBySureThings = sWasted * 0.88;
    // Partial recruits from incomplete groups still bring ~0.45 free new users on average
    const partialFreeUsers = pHit * (1 - completionRate) * 0.45;

    const incNewUsers = Math.max(
      1,
      Math.round(
        completedByPersuadables * requiredNewUsers +
          partialFreeUsers -
          dogHurt * 0.35
      )
    );
    const incLtvValue = Math.round(incNewUsers * newUserLtv);
    // Rigid reward payout happens only upon full group completion
    const cost = Math.round(
      (completedByPersuadables + completedBySureThings) * rewardAmount
    );
    const netProfit = Math.round(incLtvValue - cost);
    const cac = Number((cost / incNewUsers).toFixed(1));
    const roi = cost > 0 ? Number((incLtvValue / cost).toFixed(2)) : 0;

    return {
      name,
      targetedCount: clampedBudget,
      persuadablesHit: pHit,
      sureThingsWasted: sWasted,
      sleepingDogsHurt: dogHurt,
      incrementalNewUsers: incNewUsers,
      incrementalGmv: incLtvValue,
      totalSubsidyCost: cost,
      cac,
      netProfit,
      roi,
    };
  };

  const responseStrategy = buildMetrics(
    '传统活跃度分发 (Response)',
    respPersuadable,
    respSure,
    respSleeping
  );
  const upliftStrategy = buildMetrics(
    '因果增益分发 (Uplift)',
    upPersuadable,
    upSure,
    0
  );

  const gmvLiftPercent =
    responseStrategy.incrementalGmv > 0
      ? Number(
          (
            ((upliftStrategy.incrementalGmv - responseStrategy.incrementalGmv) /
              responseStrategy.incrementalGmv) *
            100
          ).toFixed(1)
        )
      : 0;

  return {
    quadrants: { persuadables, sureThings, lostCauses, sleepingDogs },
    responseStrategy,
    upliftStrategy,
    gmvLiftPercent,
  };
}

export interface FissionPlanTier {
  id: string;
  label: string;
  cost: number; // Expected payout cost = P(complete) * reward
  incrementalGmv: number; // Expected incremental new-user LTV value
}

export interface UserFissionChoice {
  userId: string;
  segment: string;
  chosenTier: FissionPlanTier;
  lagrangianUtility: number;
}

export interface LagrangianBudgetResult {
  lambda: number;
  budgetLimit: number;
  totalCost: number;
  totalIncrementalGmv: number;
  overallRoi: number;
  budgetUtilization: number;
  tierDistribution: Record<string, number>;
  sampleAssignments: UserFissionChoice[];
  isOverBudget: boolean;
}

interface CohortUserProfile {
  userId: string;
  segment: string;
  tiers: FissionPlanTier[];
}

const DETERMINISTIC_COHORT: CohortUserProfile[] = Array.from(
  { length: 40 },
  (_, idx) => {
    const group = idx % 4;
    const scale = 0.8 + ((idx * 7) % 11) * 0.04;
    if (group === 0) {
      // High-potential social starter: thrives on 3-person and 5-person groups
      return {
        userId: `U${String(idx + 1).padStart(3, '0')}`,
        segment: '高潜社交客',
        tiers: [
          { id: 'none', label: '不开团', cost: 0, incrementalGmv: 0 },
          { id: 'g2', label: '2人团·8元', cost: 6, incrementalGmv: Math.round(34 * scale) },
          { id: 'g3', label: '3人团·15元', cost: 11, incrementalGmv: Math.round(72 * scale) },
          { id: 'g5', label: '5人团·30元', cost: 18, incrementalGmv: Math.round(108 * scale) },
        ],
      };
    }
    if (group === 1) {
      // Everyday buyer: sweet spot is low-threshold 2-person group
      return {
        userId: `U${String(idx + 1).padStart(3, '0')}`,
        segment: '温和老客',
        tiers: [
          { id: 'none', label: '不开团', cost: 0, incrementalGmv: 0 },
          { id: 'g2', label: '2人团·8元', cost: 5, incrementalGmv: Math.round(36 * scale) },
          { id: 'g3', label: '3人团·15元', cost: 9, incrementalGmv: Math.round(48 * scale) },
          { id: 'g5', label: '5人团·30元', cost: 14, incrementalGmv: Math.round(54 * scale) },
        ],
      };
    }
    if (group === 2) {
      // Dormant user: needs 5-person big reward to motivate sharing
      return {
        userId: `U${String(idx + 1).padStart(3, '0')}`,
        segment: '沉睡待唤醒',
        tiers: [
          { id: 'none', label: '不开团', cost: 0, incrementalGmv: 0 },
          { id: 'g2', label: '2人团·8元', cost: 4, incrementalGmv: Math.round(10 * scale) },
          { id: 'g3', label: '3人团·15元', cost: 8, incrementalGmv: Math.round(28 * scale) },
          { id: 'g5', label: '5人团·30元', cost: 16, incrementalGmv: Math.round(86 * scale) },
        ],
      };
    }
    // Organic KOC / Wool-hunter: already recruits organically, very low true incremental lift
    return {
      userId: `U${String(idx + 1).padStart(3, '0')}`,
      segment: '自然高活跃/套利',
      tiers: [
        { id: 'none', label: '不开团', cost: 0, incrementalGmv: 0 },
        { id: 'g2', label: '2人团·8元', cost: 7, incrementalGmv: Math.round(8 * scale) },
        { id: 'g3', label: '3人团·15元', cost: 13, incrementalGmv: Math.round(14 * scale) },
        { id: 'g5', label: '5人团·30元', cost: 24, incrementalGmv: Math.round(20 * scale) },
      ],
    };
  }
);

export function solveLagrangianBudget(
  lambda: number,
  budgetLimit: number
): LagrangianBudgetResult {
  const tierDistribution: Record<string, number> = {
    不开团: 0,
    '2人团·8元': 0,
    '3人团·15元': 0,
    '5人团·30元': 0,
  };
  let totalCost = 0;
  let totalIncrementalGmv = 0;
  const sampleAssignments: UserFissionChoice[] = [];

  for (let i = 0; i < DETERMINISTIC_COHORT.length; i++) {
    const user = DETERMINISTIC_COHORT[i];
    let bestTier = user.tiers[0];
    let bestUtility = -Infinity;

    for (const tier of user.tiers) {
      const utility = tier.incrementalGmv - lambda * tier.cost;
      if (utility > bestUtility) {
        bestUtility = utility;
        bestTier = tier;
      }
    }

    totalCost += bestTier.cost;
    totalIncrementalGmv += bestTier.incrementalGmv;
    tierDistribution[bestTier.label] =
      (tierDistribution[bestTier.label] || 0) + 1;

    if (i < 8) {
      sampleAssignments.push({
        userId: user.userId,
        segment: user.segment,
        chosenTier: bestTier,
        lagrangianUtility: Number(bestUtility.toFixed(1)),
      });
    }
  }

  const overallRoi =
    totalCost > 0 ? Number((totalIncrementalGmv / totalCost).toFixed(2)) : 0;
  const budgetUtilization =
    budgetLimit > 0 ? Number(((totalCost / budgetLimit) * 100).toFixed(1)) : 0;

  return {
    lambda: Number(lambda.toFixed(2)),
    budgetLimit,
    totalCost,
    totalIncrementalGmv,
    overallRoi,
    budgetUtilization,
    tierDistribution,
    sampleAssignments,
    isOverBudget: totalCost > budgetLimit,
  };
}

export function findOptimalLambdaForBudget(budgetLimit: number): number {
  let low = 0;
  let high = 12;
  for (let iter = 0; iter < 30; iter++) {
    const mid = (low + high) / 2;
    const res = solveLagrangianBudget(mid, budgetLimit);
    if (res.totalCost > budgetLimit) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return Number(((low + high) / 2).toFixed(2));
}

export interface RewardPointMetric {
  reward: number;
  biasedCompletedGroups: number;
  debiasedCompletedGroups: number;
  newUsers: number;
  totalRewardPayout: number;
  netValue: number;
}

export interface IncentiveElasticityResult {
  elasticityMagnitude: number;
  newUserLtv: number;
  groupSizeK: number;
  selectedReward: number;
  selectedCompletedGroups: number;
  selectedNetValue: number;
  optimalReward: number;
  maxNetValue: number;
  curve: RewardPointMetric[];
}

export function computeIncentiveElasticity(
  selectedReward: number,
  elasticityMagnitude: number,
  newUserLtv: number
): IncentiveElasticityResult {
  const groupSizeK = 3;
  const referenceReward = 20;
  const baseCompletedGroups = 120;
  const rewards = [8, 12, 16, 20, 24, 28, 32, 36, 40];

  let optimalReward = rewards[0];
  let maxNetValue = -Infinity;

  // Diminishing returns concave incentive elasticity: completion grows sub-linearly while payout grows linearly
  const effectiveE = Math.min(0.85, Math.max(0.25, elasticityMagnitude * 0.38));

  const curve: RewardPointMetric[] = rewards.map((reward) => {
    const debiasedCompletedGroups = Math.max(
      10,
      Math.round(
        baseCompletedGroups * Math.pow(reward / referenceReward, effectiveE)
      )
    );
    // Confounded historical regression over-estimates reward sensitivity due to peak holiday traffic spikes
    const biasedCompletedGroups = Math.round(
      baseCompletedGroups * (0.25 + 0.045 * reward)
    );
    const newUsers = debiasedCompletedGroups * groupSizeK;
    const totalRewardPayout = debiasedCompletedGroups * reward;
    const netValue = Math.round(newUsers * newUserLtv - totalRewardPayout);

    if (netValue > maxNetValue) {
      maxNetValue = netValue;
      optimalReward = reward;
    }

    return {
      reward,
      biasedCompletedGroups,
      debiasedCompletedGroups,
      newUsers,
      totalRewardPayout,
      netValue,
    };
  });

  const selectedCompletedGroups = Math.max(
    10,
    Math.round(
      baseCompletedGroups *
        Math.pow(selectedReward / referenceReward, effectiveE)
    )
  );
  const selectedNetValue = Math.round(
    selectedCompletedGroups * groupSizeK * newUserLtv -
      selectedCompletedGroups * selectedReward
  );

  return {
    elasticityMagnitude,
    newUserLtv,
    groupSizeK,
    selectedReward,
    selectedCompletedGroups,
    selectedNetValue,
    optimalReward,
    maxNetValue,
    curve,
  };
}

export interface TwoSidedABInput {
  trueLiftPercent: number;
  scarcityLevel: number; // 0 (abundant social pool) to 1 (saturated WeChat/friend pool)
}

export interface TwoSidedABResult {
  userSplitTreatmentLift: number;
  userSplitControlLift: number;
  userSplitObservedDiff: number;
  overestimationFactor: number;
  switchbackObservedLift: number;
  switchbackErrorMargin: number;
}

export function simulateTwoSidedAB(input: TwoSidedABInput): TwoSidedABResult {
  const { trueLiftPercent, scarcityLevel } = input;
  const clampedScarcity = Math.max(0, Math.min(1, scarcityLevel));

  // Under user-level split, treatment group poaches undecided new friends from control group's social network
  const cannibalization = Number((trueLiftPercent * 1.45 * clampedScarcity).toFixed(2));
  const userSplitTreatmentLift = Number(
    (trueLiftPercent + cannibalization * 0.65).toFixed(2)
  );
  const userSplitControlLift = Number((-cannibalization * 0.85).toFixed(2));
  const userSplitObservedDiff = Number(
    (userSplitTreatmentLift - userSplitControlLift).toFixed(2)
  );

  const overestimationFactor =
    trueLiftPercent > 0
      ? Number((userSplitObservedDiff / trueLiftPercent).toFixed(2))
      : 1;

  // Graph Cluster / City isolation suppresses cross-group poaching
  const clusterResidualBias = Number((0.25 * clampedScarcity).toFixed(2));
  const switchbackObservedLift = Number(
    (trueLiftPercent + clusterResidualBias).toFixed(2)
  );
  const switchbackErrorMargin = Number((0.4 + 0.3 * clampedScarcity).toFixed(2));

  return {
    userSplitTreatmentLift,
    userSplitControlLift,
    userSplitObservedDiff,
    overestimationFactor,
    switchbackObservedLift,
    switchbackErrorMargin,
  };
}

export function computeReadingProgress(
  completedIds: string[],
  totalCount: number
): number {
  if (totalCount <= 0) return 0;
  const uniqueCompleted = new Set(completedIds).size;
  return Math.min(100, Math.round((uniqueCompleted / totalCount) * 100));
}

export type ChapterTier = 1 | 2 | 3 | 4;
export type LearningDepthMode = 'all' | 'foundation' | 'advanced';

export function shouldRenderBlockForDepth(
  blockTier: ChapterTier | undefined,
  mode: LearningDepthMode
): boolean {
  const tier = blockTier ?? 1;
  if (mode === 'all') return true;
  if (mode === 'foundation') return tier <= 2;
  return tier >= 3;
}

export function gradeCheckpoint(
  selectedOptionIndex: number | undefined,
  correctOptionIndex: number
): { answered: boolean; isCorrect: boolean } {
  if (selectedOptionIndex === undefined || selectedOptionIndex < 0) {
    return { answered: false, isCorrect: false };
  }
  return {
    answered: true,
    isCorrect: selectedOptionIndex === correctOptionIndex,
  };
}
