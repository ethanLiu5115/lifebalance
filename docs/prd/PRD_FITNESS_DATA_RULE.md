# PRD 更新 - 健身数据记录规则

**更新时间**：2026-06-28
**更新人**：TL（Claude）
**更新原因**：明确健身数据记录规则，修复数据不一致问题

---

## 📋 更新内容

### 新增：健身数据记录规则

**位置**：模块1（时间追踪器）新增子章节

---

### 🏋️ 健身数据记录规则

**核心原则**：健身只记录次数，不记录时长

#### 数据记录

**TimeEntry 实体**：
```typescript
{
  category: 'fitness',
  startTime: '2026-06-28T18:00:00+08:00',
  endTime: '2026-06-28T19:00:00+08:00',
  duration: 60,  // 用于计算，但不显示
  fitnessMode: 'strength' | 'cardio',  // 力量训练 或 有氧运动
  note?: string
}
```

**说明**：
- ✅ `duration` 字段用于计算时间差，录入时自动填充
- ✅ `fitnessMode` 用于区分健身类型（力量训练 vs 有氧）
- ✅ **不显示时长**：UI 只显示"X次"，不显示"X分钟"
- ✅ **不记录到总时长**：健身时长不计入今日/本周总时长

#### 统计逻辑

**DailyStats 统计**：
```typescript
{
  totalDuration: 120,  // 求职120 + 睡眠0（不含健身）
  breakdown: {
    job: 120,
    sleep: 0,
    fitness: 0,  // ← 始终为 0
    worldcup_watch: 0,
    worldcup_analysis: 0
  },
  fitnessCount: 1,  // ← 健身次数
  goalsMet: {
    fitness: true  // fitnessCount >= fitnessTarget
  }
}
```

**WeeklyStats 统计**：
```typescript
{
  totals: {
    fitness: 5,  // ← 本周健身 5 次（不是分钟数）
    // ...
  },
  fitnessCompletionRate: 0.71  // 5/7天
}
```

#### 目标判断

**判断逻辑**：
- **目标**：`fitnessTargetPerWeek = 5 次/周` → 每日目标 `Math.round(5/7) = 1 次/天`
- **判断**：`fitnessCount >= getDailyTarget(date, 'fitness')`
- **达标**：实际次数 ≥ 目标次数

**不判断**：
- ❌ 不比较时长（分钟）
- ❌ 不使用 `breakdown['fitness']`

---

## 📊 实施记录

**实施时间**：2026-06-28
**实施方式**：数据层重构
**修改文件**：
1. `src/lib/queries.ts` - `calculateDailyStats` 和 `calculateWeeklyStats`
2. `src/test/verify-today-summary.ts` - 更新测试用例

**风险评估**：
- 🟢 低风险（保守方案）
- ✅ 向后兼容
- ✅ 无需数据迁移

---

*文档版本*：v0.1
*更新时间*：2026-06-28
*状态*：已实施
