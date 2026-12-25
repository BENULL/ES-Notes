import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  RotateCcw,
  Sliders,
} from 'lucide-react';
import {
  computeIncentiveElasticity,
  findOptimalLambdaForBudget,
  simulateTwoSidedAB,
  simulateUpliftQuadrants,
  solveLagrangianBudget,
} from '../utils/strategyMath';

export const UpliftSimulator: React.FC = () => {
  const [rewardAmount, setRewardAmount] = useState(15);
  const [requiredNewUsers, setRequiredNewUsers] = useState(3);
  const [budgetCount, setBudgetCount] = useState(300);
  const [sensitivityBoost, setSensitivityBoost] = useState(1.0);
  const newUserLtv = 45;

  const result = useMemo(
    () =>
      simulateUpliftQuadrants({
        rewardAmount,
        requiredNewUsers,
        newUserLtv,
        budgetCount,
        sensitivityBoost,
      }),
    [rewardAmount, requiredNewUsers, budgetCount, sensitivityBoost]
  );

  const total = 1000;
  const pct = (n: number) => `${((n / total) * 100).toFixed(1)}%`;

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
        <div>
          <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
            交互实验 1.1 · 1,000 名潜在团长用户池
          </p>
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-1">
            裂变开团 Uplift 四象限与发奖 ROI 对比沙盘
          </h4>
        </div>
        <button
          type="button"
          onClick={() => {
            setRewardAmount(15);
            setRequiredNewUsers(3);
            setBudgetCount(300);
            setSensitivityBoost(1.0);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          重置参数
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="uplift-reward" className="font-medium text-stone-800 dark:text-stone-200">
                成团锁定奖励金额 R
              </label>
              <span className="font-mono tabular-nums text-[#1E3A8A] dark:text-sky-400 font-semibold">
                {rewardAmount} 元
              </span>
            </div>
            <input
              id="uplift-reward"
              type="range"
              min={8}
              max={35}
              step={1}
              value={rewardAmount}
              onChange={(e) => setRewardAmount(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="uplift-k" className="font-medium text-stone-800 dark:text-stone-200">
                成团所需拉新人数 K
              </label>
              <span className="font-mono tabular-nums text-[#1E3A8A] dark:text-sky-400 font-semibold">
                拉满 {requiredNewUsers} 个新人
              </span>
            </div>
            <input
              id="uplift-k"
              type="range"
              min={2}
              max={5}
              step={1}
              value={requiredNewUsers}
              onChange={(e) => setRequiredNewUsers(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="uplift-budget" className="font-medium text-stone-800 dark:text-stone-200">
                开放开团入口名额
              </label>
              <span className="font-mono tabular-nums text-[#1E3A8A] dark:text-sky-400 font-semibold">
                {budgetCount} 人
              </span>
            </div>
            <input
              id="uplift-budget"
              type="range"
              min={100}
              max={800}
              step={25}
              value={budgetCount}
              onChange={(e) => setBudgetCount(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-1.5">
              <label htmlFor="uplift-sens" className="font-medium text-stone-800 dark:text-stone-200">
                人群社交裂变敏感度系数
              </label>
              <span className="font-mono tabular-nums text-[#1E3A8A] dark:text-sky-400 font-semibold">
                {sensitivityBoost.toFixed(2)}×
              </span>
            </div>
            <input
              id="uplift-sens"
              type="range"
              min={0.6}
              max={1.5}
              step={0.05}
              value={sensitivityBoost}
              onChange={(e) => setSensitivityBoost(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div className="pt-3 border-t border-stone-100 dark:border-stone-800">
            <p className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-3">
              大盘 1,000 名潜在团长四象限分布（单新客 LTV 按 ¥{newUserLtv} 计）
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
                <div className="text-stone-600 dark:text-stone-400">激励敏感型 (目标)</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-[#1E3A8A] dark:text-sky-400 mt-0.5">
                  {result.quadrants.persuadables} 人 · {pct(result.quadrants.persuadables)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
                <div className="text-stone-600 dark:text-stone-400">自然KOC/薅毛党 (易浪费)</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-[#78350F] dark:text-amber-400 mt-0.5">
                  {result.quadrants.sureThings} 人 · {pct(result.quadrants.sureThings)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
                <div className="text-stone-600 dark:text-stone-400">拉不满K人型</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-stone-700 dark:text-stone-300 mt-0.5">
                  {result.quadrants.lostCauses} 人 · {pct(result.quadrants.lostCauses)}
                </div>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
                <div className="text-stone-600 dark:text-stone-400">反感打扰型 (避坑)</div>
                <div className="font-mono tabular-nums text-sm font-semibold text-rose-700 dark:text-rose-400 mt-0.5">
                  {result.quadrants.sleepingDogs} 人 · {pct(result.quadrants.sleepingDogs)}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[result.responseStrategy, result.upliftStrategy].map((item, idx) => {
            const isUplift = idx === 1;
            return (
              <div
                key={item.name}
                className={`rounded-lg p-4 border ${
                  isUplift
                    ? 'border-[#1E3A8A]/40 dark:border-sky-700/60 bg-[#F4F7FB] dark:bg-sky-950/20'
                    : 'border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-900/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200/80 dark:border-stone-800">
                  <span className="text-sm font-semibold text-stone-900 dark:text-stone-100 leading-snug">
                    {item.name}
                  </span>
                  {isUplift ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      优胜方案
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      无效补贴
                    </span>
                  )}
                </div>
                <dl className="mt-3 space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">命中裂变敏感客</dt>
                    <dd className="font-mono tabular-nums font-medium text-stone-900 dark:text-stone-100">
                      {item.persuadablesHit} 人
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">误发套利KOC(浪费)</dt>
                    <dd className="font-mono tabular-nums font-medium text-stone-900 dark:text-stone-100">
                      {item.sureThingsWasted} 人
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">净增真新客数</dt>
                    <dd className="font-mono tabular-nums font-semibold text-stone-900 dark:text-stone-100">
                      {item.incrementalNewUsers} 人
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">单新客成本 (CAC)</dt>
                    <dd className="font-mono tabular-nums text-stone-800 dark:text-stone-200">
                      ¥{item.cac}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">新增新客总价值</dt>
                    <dd className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                      ¥{item.incrementalGmv.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-stone-600 dark:text-stone-400">实际成团兑现支出</dt>
                    <dd className="font-mono tabular-nums text-stone-800 dark:text-stone-200">
                      ¥{item.totalSubsidyCost.toLocaleString()}
                    </dd>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-stone-200/80 dark:border-stone-800">
                    <dt className="font-medium text-stone-800 dark:text-stone-200">拉新 LTV/CAC ROI</dt>
                    <dd className="font-mono tabular-nums text-base font-bold text-stone-900 dark:text-white">
                      {item.roi}×
                    </dd>
                  </div>
                </dl>
              </div>
            );
          })}
          <div className="sm:col-span-2 rounded-lg bg-[#F7F4EE] dark:bg-stone-900 px-4 py-3 text-xs text-stone-700 dark:text-stone-300 flex items-center justify-between gap-4">
            <span>
              Uplift 避开了“只拉自己小号/互助群洗牌”的自然套利者与反感人群（未成团组还免费贡献了部分单拉新客），净增量价值提升
            </span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
              +{result.gmvLiftPercent}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const LagrangianSimulator: React.FC = () => {
  const [budgetLimit, setBudgetLimit] = useState(260);
  const [lambda, setLambda] = useState(4.2);

  const result = useMemo(
    () => solveLagrangianBudget(lambda, budgetLimit),
    [lambda, budgetLimit]
  );

  const handleAutoSolve = () => {
    const opt = findOptimalLambdaForBudget(budgetLimit);
    setLambda(opt);
  };

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
        <div>
          <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
            交互实验 2.1 · 40 名分层团长 × 4 档开团配置
          </p>
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-1">
            裂变团型组合 MCKP 与影子价格 λ 预算求解器
          </h4>
        </div>
        <button
          type="button"
          onClick={handleAutoSolve}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#1E3A8A] hover:bg-[#172D6E] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Sliders className="w-3.5 h-3.5" />
          二分求解最优 λ*
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="lag-lambda" className="font-medium text-stone-800 dark:text-stone-200">
                影子价格 λ（最低边际拉新 ROI 门槛）
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {lambda.toFixed(2)}
              </span>
            </div>
            <input
              id="lag-lambda"
              type="range"
              min={0.5}
              max={9.0}
              step={0.1}
              value={lambda}
              onChange={(e) => setLambda(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
            <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
              调高 λ 收紧发奖门槛，优先让高潜用户开低消耗高转化团；调低 λ 放宽至 5 人高奖团。
            </p>
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="lag-budget" className="font-medium text-stone-800 dark:text-stone-200">
                全局裂变预期发奖预算上限 B
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {budgetLimit} 元
              </span>
            </div>
            <input
              id="lag-budget"
              type="range"
              min={100}
              max={500}
              step={20}
              value={budgetLimit}
              onChange={(e) => setBudgetLimit(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
              <div className="text-xs text-stone-500 dark:text-stone-400">预期奖励消耗</div>
              <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                ¥{result.totalCost}
              </div>
              <div
                className={`text-xs mt-1 font-medium ${
                  result.isOverBudget
                    ? 'text-rose-700 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {result.isOverBudget
                  ? `▲ 超出预算 (${result.budgetUtilization}%)`
                  : `● 预算内 (${result.budgetUtilization}%)`}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
              <div className="text-xs text-stone-500 dark:text-stone-400">预期新客总价值</div>
              <div className="font-mono tabular-nums text-lg font-bold text-[#1E3A8A] dark:text-sky-400 mt-0.5">
                ¥{result.totalIncrementalGmv}
              </div>
              <div className="text-xs text-stone-600 dark:text-stone-400 mt-1 font-mono tabular-nums">
                整体 ROI {result.overallRoi}×
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              40 名团长开团档位分布（成本 = 成团率 × 奖金）
            </div>
            {Object.entries(result.tierDistribution).map(([label, count]) => (
              <div key={label} className="flex items-center gap-3 text-xs">
                <span className="w-20 text-stone-700 dark:text-stone-300 shrink-0">{label}</span>
                <div className="flex-1 h-2 bg-stone-100 dark:bg-stone-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#1E3A8A] dark:bg-sky-500 transition-all duration-200"
                    style={{ width: `${(count / 40) * 100}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono tabular-nums text-stone-700 dark:text-stone-300">
                  {count} 人
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 overflow-x-auto">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400 mb-2">
            抽样团长实时决策明细（最大化 增量LTV - λ · 预期兑现奖金）
          </div>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-stone-200 dark:border-stone-800 text-stone-500 dark:text-stone-400">
                <th className="py-2 pr-3 font-medium">用户</th>
                <th className="py-2 px-3 font-medium">分层画像</th>
                <th className="py-2 px-3 font-medium">下发团型</th>
                <th className="py-2 px-3 font-medium text-right">预期增量 LTV</th>
                <th className="py-2 pl-3 font-medium text-right">对偶效用</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 dark:divide-stone-800/80">
              {result.sampleAssignments.map((row) => (
                <tr key={row.userId}>
                  <td className="py-2.5 pr-3 font-mono tabular-nums text-stone-800 dark:text-stone-200">
                    {row.userId}
                  </td>
                  <td className="py-2.5 px-3 text-stone-700 dark:text-stone-300">{row.segment}</td>
                  <td className="py-2.5 px-3 font-medium text-[#1E3A8A] dark:text-sky-400 whitespace-nowrap">
                    {row.chosenTier.label}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-stone-800 dark:text-stone-200">
                    ¥{row.chosenTier.incrementalGmv}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-stone-600 dark:text-stone-400">
                    {row.lagrangianUtility}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const ElasticitySimulator: React.FC = () => {
  const [selectedReward, setSelectedReward] = useState(16);
  const [elasticity, setElasticity] = useState(1.3);
  const [newUserLtv, setNewUserLtv] = useState(24);
  const [showBiasedCurve, setShowBiasedCurve] = useState(true);

  const result = useMemo(
    () => computeIncentiveElasticity(selectedReward, elasticity, newUserLtv),
    [selectedReward, elasticity, newUserLtv]
  );

  // SVG coordinate helpers
  const width = 460;
  const height = 220;
  const padX = 42;
  const padY = 24;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const maxGroups = 280;

  const toX = (reward: number) => padX + ((reward - 8) / (40 - 8)) * plotW;
  const toY = (groups: number) =>
    height - padY - (Math.min(maxGroups, groups) / maxGroups) * plotH;

  const debiasedPath = result.curve
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${toX(p.reward).toFixed(1)} ${toY(p.debiasedCompletedGroups).toFixed(1)}`
    )
    .join(' ');
  const biasedPath = result.curve
    .map(
      (p, idx) =>
        `${idx === 0 ? 'M' : 'L'} ${toX(p.reward).toFixed(1)} ${toY(p.biasedCompletedGroups).toFixed(1)}`
    )
    .join(' ');

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-stone-200 dark:border-stone-800">
        <div>
          <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
            交互实验 3.1 · 奖励内生性与最优开团定额（固定 K = 3 人团）
          </p>
          <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-1">
            真实激励弹性曲线 vs 大促混杂回归假象
          </h4>
        </div>
        <button
          type="button"
          onClick={() => setShowBiasedCurve((v) => !v)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
        >
          {showBiasedCurve ? '隐藏历史混杂曲线' : '显示历史混杂曲线'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="reward-val" className="font-medium text-stone-800 dark:text-stone-200">
                当前测试开团奖励 R
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {selectedReward} 元
              </span>
            </div>
            <input
              id="reward-val"
              type="range"
              min={8}
              max={40}
              step={4}
              value={selectedReward}
              onChange={(e) => setSelectedReward(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="elast-val" className="font-medium text-stone-800 dark:text-stone-200">
                真实奖金激励弹性系数
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {elasticity.toFixed(1)}
              </span>
            </div>
            <input
              id="elast-val"
              type="range"
              min={0.8}
              max={2.2}
              step={0.1}
              value={elasticity}
              onChange={(e) => setElasticity(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="ltv-val" className="font-medium text-stone-800 dark:text-stone-200">
                单新客净毛利 LTV
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {newUserLtv} 元
              </span>
            </div>
            <input
              id="ltv-val"
              type="range"
              min={12}
              max={45}
              step={3}
              value={newUserLtv}
              onChange={(e) => setNewUserLtv(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-[#F7F4EE] dark:bg-stone-900">
              <div className="text-xs text-stone-500 dark:text-stone-400">当前奖励净收益</div>
              <div className="font-mono tabular-nums text-lg font-bold text-stone-900 dark:text-stone-100 mt-0.5">
                ¥{result.selectedNetValue.toLocaleString()}
              </div>
              <div className="text-xs text-stone-600 dark:text-stone-400 mt-1 font-mono tabular-nums whitespace-nowrap">
                {result.selectedCompletedGroups} 团 · {result.selectedCompletedGroups * result.groupSizeK} 新客
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#F4F7FB] dark:bg-sky-950/30 border border-[#1E3A8A]/20 dark:border-sky-800">
              <div className="text-xs text-stone-600 dark:text-stone-400">全局最优奖励 R*</div>
              <div className="font-mono tabular-nums text-lg font-bold text-[#1E3A8A] dark:text-sky-400 mt-0.5">
                ¥{result.optimalReward}
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400 mt-1 font-mono tabular-nums">
                最高净收益 ¥{result.maxNetValue.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between">
          <div className="rounded-lg bg-[#FBF9F5] dark:bg-stone-900/60 border border-stone-200 dark:border-stone-800 p-4">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label="开团奖励金额与成团量弹性对比曲线图"
            >
              {[60, 140, 220].map((tick) => (
                <g key={tick}>
                  <line
                    x1={padX}
                    y1={toY(tick)}
                    x2={width - padX}
                    y2={toY(tick)}
                    stroke="currentColor"
                    className="text-stone-200 dark:text-stone-800"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padX - 8}
                    y={toY(tick) + 4}
                    textAnchor="end"
                    className="fill-stone-400 text-[10px] font-mono"
                  >
                    {tick}团
                  </text>
                </g>
              ))}

              {[8, 16, 24, 32, 40].map((r) => (
                <text
                  key={r}
                  x={toX(r)}
                  y={height - 4}
                  textAnchor="middle"
                  className="fill-stone-500 text-[10px] font-mono"
                >
                  ¥{r}
                </text>
              ))}

              {showBiasedCurve && (
                <path
                  d={biasedPath}
                  fill="none"
                  stroke="#B45309"
                  strokeWidth={2}
                  strokeDasharray="5 4"
                />
              )}

              <path
                d={debiasedPath}
                fill="none"
                stroke="#1E3A8A"
                strokeWidth={2.5}
              />

              <circle
                cx={toX(result.optimalReward)}
                cy={toY(
                  result.curve.find((c) => c.reward === result.optimalReward)
                    ?.debiasedCompletedGroups || 120
                )}
                r={5}
                fill="#059669"
              />
              <circle
                cx={toX(selectedReward)}
                cy={toY(result.selectedCompletedGroups)}
                r={6}
                fill="#1E3A8A"
                stroke="#ffffff"
                strokeWidth={2}
              />
            </svg>

            <div className="flex flex-wrap items-center gap-5 mt-3 pt-3 border-t border-stone-200/70 dark:border-stone-800 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-[#1E3A8A] inline-block" />
                <span className="text-stone-700 dark:text-stone-300">去偏边际递减曲线 (DML/IV)</span>
              </div>
              {showBiasedCurve && (
                <div className="flex items-center gap-2">
                  <span className="w-4 h-0.5 border-t-2 border-dashed border-[#B45309] inline-block" />
                  <span className="text-stone-700 dark:text-stone-300">大促混杂假象 (越加码越线性暴涨)</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
                <span className="text-stone-700 dark:text-stone-300">
                  最优净收益定额 (¥{result.optimalReward})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const AbTestSimulator: React.FC = () => {
  const [trueLift, setTrueLift] = useState(4.0);
  const [scarcity, setScarcity] = useState(0.75);

  const result = useMemo(
    () => simulateTwoSidedAB({ trueLiftPercent: trueLift, scarcityLevel: scarcity }),
    [trueLift, scarcity]
  );

  return (
    <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1C1B1A] p-6">
      <div className="pb-5 border-b border-stone-200 dark:border-stone-800">
        <p className="text-xs tracking-wider uppercase text-stone-500 dark:text-stone-400">
          交互实验 6.1 · 社交裂变 SUTVA 失效模拟
        </p>
        <h4 className="text-lg font-semibold text-stone-900 dark:text-stone-100 mt-1">
          社交池抢新虹吸假象 vs 社交图聚类/城市隔离效果
        </h4>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="ab-lift" className="font-medium text-stone-800 dark:text-stone-200">
                裂变策略全量真实增量 (Ground Truth)
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                +{trueLift.toFixed(1)}%
              </span>
            </div>
            <input
              id="ab-lift"
              type="range"
              min={1.0}
              max={10.0}
              step={0.5}
              value={trueLift}
              onChange={(e) => setTrueLift(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-sm mb-2">
              <label htmlFor="ab-scarcity" className="font-medium text-stone-800 dark:text-stone-200">
                待拉新熟人社交池饱和度
              </label>
              <span className="font-mono tabular-nums font-semibold text-[#1E3A8A] dark:text-sky-400">
                {Math.round(scarcity * 100)}%
              </span>
            </div>
            <input
              id="ab-scarcity"
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={scarcity}
              onChange={(e) => setScarcity(Number(e.target.value))}
              className="w-full accent-[#1E3A8A] cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-lg border border-stone-200 dark:border-stone-800 bg-[#FBF9F5] dark:bg-stone-900/50 p-4">
            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              传统按开团人 ID 分流
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-600 dark:text-stone-400">实验组表观成团增量</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-emerald-700 dark:text-emerald-400 font-semibold">
                  <ArrowUpRight className="w-3.5 h-3.5" />+{result.userSplitTreatmentLift}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600 dark:text-stone-400">对照组共同好友被抢占</span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-rose-700 dark:text-rose-400 font-semibold">
                  <ArrowDownRight className="w-3.5 h-3.5" />
                  {result.userSplitControlLift}%
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800 text-sm">
                <span className="font-medium text-stone-800 dark:text-stone-200">A/B 观测净差值</span>
                <span className="font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400">
                  +{result.userSplitObservedDiff}%
                </span>
              </div>
              <div className="text-xs text-amber-700 dark:text-amber-400 font-medium pt-1">
                高估倍数：{result.overestimationFactor}×（推全必缩水）
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-[#1E3A8A]/40 dark:border-sky-700/60 bg-[#F4F7FB] dark:bg-sky-950/20 p-4">
            <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
              Cluster / 城市社交圈隔离
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-600 dark:text-stone-400">组间好友串流</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">基本隔离</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600 dark:text-stone-400">估计误差区间</span>
                <span className="font-mono tabular-nums text-stone-700 dark:text-stone-300">
                  ±{result.switchbackErrorMargin}%
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-stone-200 dark:border-stone-800 text-sm">
                <span className="font-medium text-stone-800 dark:text-stone-200">真实观测增量</span>
                <span className="font-mono tabular-nums font-bold text-[#1E3A8A] dark:text-sky-400">
                  +{result.switchbackObservedLift}%
                </span>
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium pt-1">
                ● 接近全量真实拉新 (+{trueLift.toFixed(1)}%)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
