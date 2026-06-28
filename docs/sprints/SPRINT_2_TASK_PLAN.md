# Sprint 2 详细任务分配计划

**预计时间**：2026-07-09 ~ 2026-07-22  
**目标**：渐进式目标 + 目标可视化 + 视觉区分

**注意**：基于用户反馈，Sprint 2 聚焦核心价值：渐进式目标 + 目标可视化。观赛计划功能已移除。

---

## 📋 任务拆分策略

Sprint 2 预计需要 3 个 Agents 分两批工作：
- **Agent S2A**：渐进式目标引擎（第 1 批）
- **Agent S2C**：目标可视化组件（第 1 批，与 S2A 并行）
- **Agent S2D**：集成测试 + Bug 修复（第 2 批）

---

## 🎯 Agent S2A：渐进式目标引擎

### 任务描述
实现渐进式目标的核心逻辑和配置界面。

### 交付物
1. **TypeScript 类型扩展**（如需要）
2. **目标计算逻辑**
   - getDailyTarget(date, category): 获取指定日期的目标
   - checkGoalAchievement(date, category): 检查是否达标
   - calculateNextWeekTarget(weekStats): 计算下周目标
3. **目标配置界面**
   - 设置起始目标（默认 120 分钟）
   - 显示当前目标进度
   - 显示调整历史

### 文件
- `src/lib/goalEngine.ts`
- `src/components/GoalConfig/GoalConfig.tsx`
- `src/components/GoalProgress/GoalProgress.tsx`

### 依赖
- Agent 3A 的数据层
- Agent 3B 的 Zustand store

---

## 📊 Agent S2B：目标可视化

### 任务描述
实现目标完成度的可视化展示。

### 交付物
1. **今日目标进度组件**
   - 每个分类的进度条
   - 达标/未达标标识
   - 实时更新

2. **本周统计组件**
   - 本周累计 vs 目标对比
   - 达标率统计
   - 简单的趋势图（使用 Recharts）

3. **历史趋势组件**（可选）
   - 7 天趋势折线图
   - 对比上周数据

### 文件
- `src/components/Dashboard/GoalProgress.tsx`
- `src/components/Dashboard/WeeklyStats.tsx`
- `src/components/Dashboard/WeeklyTrend.tsx`（可选）

### 依赖
- Agent 3C（今日看板）
- Agent 3D（本周看板）
- Agent S2A（目标引擎）

---

## 🧪 Agent S2D：集成测试

### 任务描述
对 Sprint 2 的功能进行全面测试。

### 交付物
1. **功能测试用例**
   - 渐进式目标配置和计算
   - 观赛计划 CRUD
   - 目标可视化数据准确性

2. **Bug 修复**（与开发 Agents 协作）

3. **测试报告**

### 文件
- `SPRINT_2_TEST_PLAN.md`
- `SPRINT_2_TEST_REPORT.md`

---

## 🔗 任务依赖关系

```
Sprint 1 完成
  ├── Agent S2A（目标引擎）
  ├── Agent S2B（目标可视化） ──┐
  └── Agent S2C（视觉区分） ────┤ 并行工作
                                 │
Agent S2D（测试） ← 最后启动 ────┘
```

---

## 📅 执行时间线

### Day 1-2
- 启动 Agent S2A 和 S2B（并行）

### Day 3-4
- 启动 Agent S2C（与 S2A/S2B 并行）

### Day 5-6
- Agent S2A、S2B、S2C 完成后
- 启动 Agent S2D（集成测试）

### Day 7
- 修复 Bug
- 准备 Sprint Review

---

## ✅ 完成标准

**功能标准**：
- [ ] 可以设置渐进式目标（起始值 120 分钟）
- [ ] 可以添加/编辑/删除观赛计划
- [ ] 目标进度可视化准确显示
- [ ] 移动端适配良好

**质量标准**：
- [ ] 代码通过 ESLint
- [ ] 核心功能测试通过率 100%
- [ ] 无明显 Bug

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*状态：待 Sprint 1 完成后启动*
