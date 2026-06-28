# Agent S2A - 渐进式目标引擎实现

## 🎯 任务目标

实现渐进式目标引擎的核心逻辑和配置界面。

## 📋 前置条件

- ✅ Sprint 1 所有功能完成
- ✅ Agent 4 测试通过
- ✅ Bug 修复完成（Agent 5）

## 📚 参考文档

1. **PRD**：/Users/liuyifei/PycharmProjects/LifeBalance/PRD.md（第 3 章）
2. **数据层设计**：/Users/liuyifei/PycharmProjects/LifeBalance/DATA_LAYER_DESIGN.md
3. **Sprint 2 需求草稿**：/Users/liuyifei/PycharmProjects/LifeBalance/SPRINT_2_DRAFT.md

## 🔨 核心任务

### 1. 实现渐进式目标计算引擎

**文件**：`src/lib/goalEngine.ts`

**功能要求**：
- `getDailyTarget(date, category): number` - 获取指定日期和分类的日目标
- `checkGoalAchievement(date, category): boolean` - 检查是否达标
- `calculateNextWeekTarget(weekStats): ProgressiveGoal` - 计算下周目标
- `adjustProgressiveGoal(currentGoal, stats): ProgressiveGoal` - 根据本周表现调整目标

**规则实现**：
- **Week 1**：固定求职目标 120 分钟/天
- **调整机制**：
  - 连续 3 天达标 → 下周 +30 分钟
  - 连续 2 天未达标 → 下周 -30 分钟（不低于当前水平）
- **目标范围**：120 分钟 → 300 分钟（5 小时）

**示例**：
```typescript
// Week 1: 120 分钟
const goalWeek1 = { initialJobTarget: 120, incrementStep: 30 }

// Week 2: 如果连续 3 天达标 → 150 分钟
// Week 2: 如果连续 2 天未达标 → 90 分钟（不低于 120）
```

---

### 2. 实现目标配置界面

**文件**：`src/components/GoalConfig/GoalConfig.tsx`

**功能要求**：
- 显示当前目标配置
- 允许用户修改初始目标（默认 120 分钟）
- 显示目标调整历史
- 显示下周预测目标

**UI 设计**：
- 当前目标展示卡片
- 目标设置表单
- 调整历史记录

**使用组件**：Card, Button（来自 Agent 1）

---

### 3. 实现目标进度展示

**文件**：`src/components/GoalProgress/GoalProgress.tsx`

**功能要求**：
- 显示今日目标进度条
- 显示距离目标的剩余时间
- 显示是否达标（✅/❌）
- 显示本周达标率

**UI 设计**：
- 今日进度卡片
- 本周达标率统计
- 简单的趋势指示器

**使用组件**：Card, ProgressBar（来自 Agent 1）

---

## ✅ 完成标准

- [ ] 渐进式目标计算逻辑正确
- [ ] 目标配置界面可用
- [ ] 目标进度展示准确
- [ ] 代码通过 ESLint
- [ ] 输出完成报告到 `AGENT_S2A_REPORT.md`

**时间估计**：2 天

开始吧！
