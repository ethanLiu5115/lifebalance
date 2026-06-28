# Bug #17: 健身目标硬编码 & 健身录入优化

**报告时间**：2026-06-28
**报告人**：用户
**优先级**：🔴 P0（硬编码错误） + 💡 产品建议

---

## 问题 1：健身目标硬编码为 7

**症状**：
- 本周健身卡片显示："❌ 0/7 次，未完成"
- 但目标设置是每周 5 次

**位置**：`WeekSummary.tsx:334`

**硬编码**：
```typescript
<p className="text-xl font-bold text-gray-900">{fitnessGoalMetDays} / 7 天</p>
```

**期望**：
- 应该动态读取用户设置的健身目标
- 如果目标每周 5 次，应该显示"X/5 天"

**修复**：
```typescript
const fitnessWeeklyTarget = getDailyTarget(today, 'fitness');
// ...
<p className="text-xl font-bold text-gray-900">{fitnessGoalMetDays} / {fitnessWeeklyTarget} 天</p>
```

---

## 问题 2：健身录入优化建议

**用户建议**：
- 健身只需要记录次数，不需要记录时间
- 简化录入流程

**当前**：
- 时间录入需要选择时间范围
- 健身也是按时间记录

**建议**：
- 健身录入改为"次数"（0次、1次、2次）
- 快速点击按钮增加次数
- 不需要时间范围

**优先级**：💡 P2（可选优化）

---

## 下一步

1. **立即修复硬编码问题**
2. **评估健身录入优化是否纳入 Sprint 3**
