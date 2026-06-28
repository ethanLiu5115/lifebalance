# Agent 3D 任务 - 本周数据看板

## 🎯 任务目标

实现本周数据汇总组件，显示本周累计时间和日均值。

## 📋 前置条件

- ✅ Agent 3A：类型定义 + 数据层 + 查询函数
- ✅ Agent 3B：Zustand store（可共享状态）
- ✅ Agent 3C：今日数据看板（可作为参考）

## 📚 参考文档

1. **查询函数**：/Users/liuyifei/PycharmProjects/LifeBalance/src/lib/queries.ts
   - 使用 `getWeekEntries()` 和 `calculateWeeklyStats()`
2. **AGENT_3_TASK.md**：/Users/liuyifei/PycharmProjects/LifeBalance/AGENT_3_TASK.md 第 3.2 节
3. **基础组件**：Card, ProgressBar（Agent 1 创建）

## 🔨 实现任务

### 实现本周数据汇总组件
**文件**：`src/components/Dashboard/WeekSummary.tsx`

**功能要求**：
1. 显示本周累计各分类时长（求职、观赛、分析、睡眠、健身）
2. 显示日均值计算（总时长 / 天数）
3. 简单的柱状图或进度条对比（可选，MVP 可以先做简单版）
4. 可以按周查看（MVP 先只做本周）

**数据计算**（使用 Agent 3A 的查询函数）：
```typescript
const weekStats = calculateWeeklyStats(getWeekEntries())
// 返回：
// {
//   totalJob: 840,           // 本周求职总时长（分钟）
//   avgJob: 120,             // 日均求职时长
//   totalWorldcupWatch: 1260,
//   totalWorldcupAnalysis: 315,
//   totalSleep: 2100,
//   totalFitness: 420,
//   dailyBreakdown: [...]    // 每日明细
// }
```

**UI 设计**：
- 标题："本周数据" + 日期范围（如 "6月23日 - 6月29日"）
- 5 个分类卡片（使用 Card 组件）
- 每个卡片显示：
  - 分类名称
  - 本周总时长
  - 日均时长
  - 简单的进度条（对比目标，如求职目标 840 分钟/周）
- 响应式布局

**使用组件**：Card, ProgressBar（来自 Agent 1）

**实时更新**：
- 与今日看板保持一致，支持实时刷新

**工作目录**：/Users/liuyifei/PycharmProjects/LifeBalance

**完成标准**：
1. 本周各分类总时长准确显示
2. 日均值计算正确
3. 移动端显示正常
4. 代码通过 ESLint
5. 输出完成报告到 AGENT_3D_REPORT.md

**时间估计**：1 天

开始吧！
