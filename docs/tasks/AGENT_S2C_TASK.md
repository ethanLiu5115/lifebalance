# Agent S2C - 目标可视化组件

## 🎯 任务目标

实现目标完成度的可视化展示组件。

## 📋 前置条件

- ✅ Sprint 1 所有功能完成
- ✅ Agent S2A 完成渐进式目标引擎（至少核心计算逻辑）
- ✅ 观赛计划功能已移除（Sprint 2 聚焦核心价值：渐进式目标 + 目标可视化）

## 📚 参考文档

1. **Sprint 2 需求草稿**：/Users/liuyifei/PycharmProjects/LifeBalance/SPRINT_2_DRAFT.md
2. **Agent S2A 输出**：/Users/liuyifei/PycharmProjects/LifeBalance/AGENT_S2A_REPORT.md（完成后读取）
3. **数据层设计**：/Users/liuyifei/PycharmProjects/LifeBalance/DATA_LAYER_DESIGN.md

## 🔨 核心任务

### 1. 实现今日目标进度组件

**文件**：`src/components/Dashboard/GoalProgress.tsx`

**功能要求**：
- 显示今日各分类目标进度
- 进度条对比目标值
- 显示达标/未达标状态
- 显示距离目标的剩余时间

**数据源**：
- 使用 Agent S2A 的 `getDailyTarget()` 获取目标
- 使用 Agent 3A 的 `calculateDailyStats()` 获取实际值

**UI 设计**：
- 5 个分类进度卡片
- 每个卡片显示：分类名、当前时长、目标时长、进度条、达标状态

**使用组件**：Card, ProgressBar（来自 Agent 1）

---

### 2. 实现本周统计组件

**文件**：`src/components/Dashboard/WeeklyStats.tsx`

**功能要求**：
- 显示本周累计 vs 目标对比
- 显示达标率（达标天数 / 总天数）
- 显示日均值

**数据源**：
- 使用 Agent 3A 的 `calculateWeeklyStats()` 获取本周数据
- 使用 Agent S2A 的 `getDailyTarget()` 获取每日目标

**UI 设计**：
- 本周总览卡片
- 达标率统计
- 日均值对比

**使用组件**：Card, ProgressBar（来自 Agent 1）

---

### 3. 实现历史趋势组件（可选）

**文件**：`src/components/Dashboard/WeeklyTrend.tsx`

**功能要求**：
- 显示 7 天趋势折线图
- 对比上周数据（增减趋势）
- 支持时间范围切换（本周/上周）

**数据源**：
- 使用 Agent 3A 的 `getEntriesByDateRange()` 获取历史数据
- 使用 Recharts 库绘制折线图

**UI 设计**：
- 折线图（使用 Recharts LineChart）
- 时间范围选择器
- 数据对比表格

**依赖**：Recharts（需要安装）

---

## ✅ 完成标准

- [ ] 今日目标进度准确显示
- [ ] 本周统计计算正确
- [ ] 达标率统计准确
- [ ] 移动端显示正常
- [ ] 代码通过 ESLint
- [ ] 输出完成报告到 `AGENT_S2C_REPORT.md`

**时间估计**：2 天

**注意**：如果 Agent S2A 还未完成，可以先实现 UI 框架，使用模拟数据。

开始吧！
