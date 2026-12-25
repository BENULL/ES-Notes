export interface CodeTemplate {
  id: string;
  title: string;
  category: string;
  language: 'python' | 'sql';
  complexity: string;
  pitfalls: string;
  code: string;
}

export const CODE_TEMPLATES: CodeTemplate[] = [
  {
    id: 'mckp-binary',
    title: '裂变团型分配 MCKP：拉格朗日二分求解 λ*',
    category: '裂变背包二分',
    language: 'python',
    complexity: '时间 O(N · K · log(1/ε)) | 空间 O(1)',
    pitfalls:
      '注意 users_costs[i][k] 必须传“预期兑现成本 = P(成团) * R”而非死板名义奖金；λ 越大筛得越严（预期总支出单调不增），需校验最小可行成本边界。',
    code: `def solve_fission_mckp(users_gains, users_expected_costs, budget, eps=1e-4):
    """
    users_gains[i][k]: 第 i 位团长开第 k 档团的预期新客净 LTV（含半截未成团白嫖增量）
    users_expected_costs[i][k]: 预期支出 = P(成团) * R_k（第 0 档不开团成本=0）
    """
    def evaluate(lam):
        total_cost = 0.0
        total_gain = 0.0
        choices = []
        for gains, costs in zip(users_gains, users_expected_costs):
            best_k = 0
            best_util = -float('inf')
            for k in range(len(gains)):
                util = gains[k] - lam * costs[k]
                if util > best_util:
                    best_util = util
                    best_k = k
            choices.append(best_k)
            total_cost += costs[best_k]
            total_gain += gains[best_k]
        return total_cost, total_gain, choices

    # 二分寻找满足预期支出 <= budget 的最小非负影子价格 lambda*
    low, high = 0.0, 100.0
    while evaluate(high)[0] > budget and high < 1e6:
        high *= 2.0

    for _ in range(50):
        if high - low < eps:
            break
        mid = (low + high) / 2.0
        cost, _, _ = evaluate(mid)
        if cost > budget:
            low = mid
        else:
            high = mid

    opt_cost, opt_gain, opt_choices = evaluate(high)
    return {"lambda": high, "expected_cost": opt_cost, "expected_ltv": opt_gain, "choices": opt_choices}`,
  },
  {
    id: 'fission-concurrency',
    title: '2026 AI Coding 高频：开团锁奖与最后1坑并发幂等状态机',
    category: '并发开团状态机',
    language: 'python',
    complexity: '时间 O(1) 锁内原子操作 | 状态机幂等护栏',
    pitfalls:
      '核心三大防御：1) 开团生成不可变快照防止后续改价违约；2) 多人同毫秒抢第 K 坑位时，仅允许严格 1 人占坑成功；3) 满 K 成团瞬间的奖金发放必须幂等防重放。',
    code: `import threading
from dataclasses import dataclass, field
from typing import Set

@dataclass
class FissionGroup:
    group_id: str
    starter_id: str
    locked_reward: float        # 开团瞬间快照锁定的奖金 R，不随大盘调价变化
    required_k: int             # 成团所需真新人数 K
    invitees: list = field(default_factory=list)
    used_devices: Set[str] = field(default_factory=set)
    status: str = "OPEN"        # OPEN -> COMPLETED -> REWARDED
    payout_count: int = 0
    _lock: threading.Lock = field(default_factory=threading.Lock)

class FissionEngine:
    def __init__(self):
        self.groups: dict[str, FissionGroup] = {}
        self.existing_users: Set[str] = set()

    def create_group(self, group_id: str, starter_id: str, reward_r: float, k: int) -> FissionGroup:
        self.existing_users.add(starter_id)
        grp = FissionGroup(group_id, starter_id, reward_r, k)
        self.groups[group_id] = grp
        return grp

    def join_group(self, group_id: str, invitee_id: str, device_fp: str) -> dict:
        grp = self.groups.get(group_id)
        if not grp:
            return {"ok": False, "reason": "GROUP_NOT_FOUND"}

        with grp._lock:
            # 1. 幂等校验：同一新人重复提交直接返回已有状态
            if invitee_id in grp.invitees:
                return {"ok": True, "idempotent": True, "status": grp.status}
            # 2. 防满员超占：最后 1 坑并发时第 2 个请求立刻挡回
            if grp.status != "OPEN" or len(grp.invitees) >= grp.required_k:
                return {"ok": False, "reason": "GROUP_FULL"}
            # 3. 拦截老客或同设备指纹换号作弊
            if invitee_id in self.existing_users or device_fp in grp.used_devices:
                return {"ok": False, "reason": "NOT_QUALIFIED_NEW_USER"}

            grp.invitees.append(invitee_id)
            grp.used_devices.add(device_fp)
            self.existing_users.add(invitee_id)

            disbursed = 0.0
            if len(grp.invitees) == grp.required_k and grp.payout_count == 0:
                grp.status = "REWARDED"
                grp.payout_count = 1   # 严格单次幂等发奖不变量
                disbursed = grp.locked_reward

            return {
                "ok": True,
                "current_count": len(grp.invitees),
                "status": grp.status,
                "disbursed_reward": disbursed,
            }`,
  },
  {
    id: 'qini-mha',
    title: 'Qini 曲线 AUUC + Multi-Head Attention 标准手撕',
    category: 'Qini与Attention',
    language: 'python',
    complexity: 'Qini O(N log N) | MHA O(B·H·L^2·d_k)',
    pitfalls:
      'Qini 必须做 Nc == 0 除零保护；Attention Mask 用 -1e9 代替 -inf 避免整行被掩盖时 Softmax 算出 NaN。',
    code: `import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
import math

def compute_qini_auuc(y_true, treatment, uplift_score):
    """y_true: 净增新客LTV或转化; treatment: 0/1是否推裂变团"""
    order = np.argsort(-np.asarray(uplift_score))
    y = np.asarray(y_true)[order]
    t = np.asarray(treatment)[order]
    n = len(y)
    nt, nc = np.cumsum(t), np.cumsum(1 - t)
    yt, yc = np.cumsum(y * t), np.cumsum(y * (1 - t))

    ratio = np.where(nc > 0, nt / np.maximum(nc, 1), 0.0)
    qini_curve = yt - yc * ratio
    overall_uplift = yt[-1] - yc[-1] * (nt[-1] / max(nc[-1], 1))
    random_baseline = np.linspace(0, overall_uplift, n)
    return {
        "auuc": float(np.trapezoid(qini_curve) / n),
        "qini_coeff": float(np.trapezoid(qini_curve - random_baseline) / n),
    }

class MultiHeadAttention(nn.Module):
    def __init__(self, d_model, num_heads):
        super().__init__()
        assert d_model % num_heads == 0
        self.h, self.d_k = num_heads, d_model // num_heads
        self.w_q = nn.Linear(d_model, d_model)
        self.w_k = nn.Linear(d_model, d_model)
        self.w_v = nn.Linear(d_model, d_model)
        self.w_o = nn.Linear(d_model, d_model)

    def forward(self, q, k, v, mask=None):
        B, L_q, _ = q.shape
        Q = self.w_q(q).view(B, L_q, self.h, self.d_k).transpose(1, 2)
        K = self.w_k(k).view(B, -1, self.h, self.d_k).transpose(1, 2)
        V = self.w_v(v).view(B, -1, self.h, self.d_k).transpose(1, 2)
        scores = torch.matmul(Q, K.transpose(-2, -1)) / math.sqrt(self.d_k)
        if mask is not None:
            scores = scores.masked_fill(mask == 0, -1e9)
        attn = F.softmax(scores, dim=-1)
        out = torch.matmul(attn, V).transpose(1, 2).contiguous().view(B, L_q, -1)
        return self.w_o(out)`,
  },
  {
    id: 'sql-fission',
    title: '裂变成团率、新客 7 日留存 & 最大连续活跃天数 SQL',
    category: '裂变成团SQL',
    language: 'sql',
    complexity: '窗口函数 + 反作弊去重',
    pitfalls:
      '统计成团与新客留存必须按 (group_id, invitee_id) 去重，且需关联团内有效真新客数量 >= required_k；连续天数用日期减 ROW_NUMBER() 构造差值分组。',
    code: `-- 1. 按天/团型统计裂变成团率、半截未成团白嫖新客数 & 真实新客7日留存率
WITH valid_joins AS (
  SELECT DISTINCT
    j.group_id,
    j.invitee_id,
    DATE(j.join_time) AS join_dt
  FROM dwd_fission_joins j
  WHERE j.is_new_user = 1 AND j.is_risk_blocked = 0
),
group_summary AS (
  SELECT
    g.group_id,
    DATE(g.create_time) AS create_dt,
    g.required_k,
    g.locked_reward,
    COUNT(v.invitee_id) AS actual_new_users,
    CASE WHEN COUNT(v.invitee_id) >= g.required_k THEN 1 ELSE 0 END AS is_completed
  FROM dwd_fission_groups g
  LEFT JOIN valid_joins v ON g.group_id = v.group_id
  GROUP BY g.group_id, DATE(g.create_time), g.required_k, g.locked_reward
),
d7_active AS (
  SELECT DISTINCT user_id, DATE(active_time) AS dt
  FROM dwd_user_orders WHERE order_status = 'PAID'
)
SELECT
  gs.create_dt,
  gs.required_k,
  COUNT(*) AS total_groups,
  ROUND(AVG(gs.is_completed), 4) AS group_completion_rate,
  SUM(gs.actual_new_users) AS total_acquired_new_users,
  SUM(CASE WHEN gs.is_completed = 0 THEN gs.actual_new_users ELSE 0 END) AS free_partial_new_users,
  SUM(gs.is_completed * gs.locked_reward) AS total_reward_payout,
  ROUND(
    COUNT(DISTINCT CASE WHEN DATEDIFF(a.dt, vj.join_dt) = 7 THEN vj.invitee_id END) * 1.0
    / NULLIF(COUNT(DISTINCT vj.invitee_id), 0), 4
  ) AS invitee_d7_retention
FROM group_summary gs
LEFT JOIN valid_joins vj ON gs.group_id = vj.group_id
LEFT JOIN d7_active a ON vj.invitee_id = a.user_id
GROUP BY gs.create_dt, gs.required_k;`,
  },
];
