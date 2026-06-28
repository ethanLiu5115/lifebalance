# Agent 3 - 核心功能开发详细任务

## 🎯 任务目标

实现 LifeBalance 的核心功能模块：时间追踪器 + 数据看板

## 📋 前置条件

✅ **已完成**：
- Agent 1 完成项目脚手架和基础组件库
- Agent 2 完成数据层设计文档

## 📚 参考文档

1. **数据层设计**：/Users/liuyifei/PycharmProjects/LifeBalance/DATA_LAYER_DESIGN.md
2. **Sprint 1 任务清单**：/Users/liuyifei/PycharmProjects/LifeBalance/SPRINT_1.md
3. **PRD**：/Users/liuyifei/PycharmProjects/LifeBalance/PRD.md
4. **技术架构**：/Users/liuyifei/PycharmProjects/LifeBalance/ARCHITECTURE.md

## 🔨 核心任务

### Task 2.2: 时间追踪器 UI

#### 2.2.1 实现 TypeScript 类型定义
**文件**：`src/types/index.ts`

参考 DATA_LAYER_DESIGN.md 第2章，实现所有接口定义：
- TimeEntry
- DailyGoal
- ProgressiveGoal
- WorldCupMatch
- UserSettings

#### 2.2.2 实现 LocalStorage 数据层
**文件**：`src/lib/storage.ts`

参考 DATA_LAYER_DESIGN.md 第3-4章，实现：
- Storage 单例类
- TimeEntryStorage（CRUD 操作）
- 数据查询函数：getTodayEntries(), getWeekEntries()
- 错误处理和数据验证

**简化要求**：
- MVP 阶段可以先跳过数据迁移逻辑（版本号初始为 0）
- 可以简化 BackupManager，基础功能即可

#### 2.2.3 创建状态管理
**文件**：`src/store/timeStore.ts`

使用 Zustand 实现：
```typescript
interface TimeStore {
  entries: TimeEntry[]
  currentTimer: {
    category: TimeCategory
    startTime: Date | null
    isRunning: boolean
  } | null
  
  // Actions
  startTimer: (category: TimeCategory) => void
  stopTimer: () => TimeEntry | null
  addManualEntry: (entry: Omit<TimeEntry, 'id' | 'createdAt'>) => void
  deleteEntry: (id: string) => void
  getTodayEntries: () => TimeEntry[]
  getWeekEntries: () => TimeEntry[]
}
```

#### 2.2.4 实现时间追踪器 UI
**文件**：`src/components/TimeTracker/TimeTracker.tsx`

**功能要求**：
1. 显示 5 个分类卡片（求职、观赛、分析、睡眠、健身）
2. 每个卡片显示：
   - 今日累计时长
   - 开始/停止按钮
   - 快速补录入口
3. 计时器实时跳动
4. 当前正在进行的计时显示

**使用组件**：
- Card (来自 Agent 1)
- Button (来自 Agent 1)
- ProgressBar (来自 Agent 1)

#### 2.2.5 实现快速补录 Modal
**文件**：`src/components/TimeTracker/QuickLogModal.tsx`

**功能要求**：
1. 点击分类卡片 → 弹出 Modal
2. 用户输入：
   - 日期（默认今天）
   - 开始时间
   - 结束时间（或直接输入时长）
   - 备注（可选）
3. 保存到 LocalStorage

**使用组件**：
- Modal (来自 Agent 1)
- Button (来自 Agent 1)

#### 2.2.6 实现时间轴视图
**文件**：`src/components/TimeTracker/TimelineView.tsx`

**功能要求**：
1. 以时间轴形式展示今天的记录
2. 不同分类用不同颜色标识
3. 显示开始-结束时间和时长
4. 支持删除记录

---

### Task 3.1: 今日数据汇总

**文件**：`src/components/Dashboard/TodaySummary.tsx`

**功能要求**：
1. 显示今日各分类总时长
2. 显示求职进度条（对比目标 2 小时）
3. 显示是否达标（✅/❌）
4. 实时更新（新增记录后自动刷新）

**数据计算**：
```typescript
// 今日数据统计
const todayStats = calculateDailyStats(getTodayEntries())
// {
//   job: 120,  // 分钟
//   worldcup_watch: 180,
//   worldcup_analysis: 45,
//   sleep: 300,
//   fitness: 60
// }
```

**使用组件**：
- Card (来自 Agent 1)
- ProgressBar (来自 Agent 1)

---

### Task 3.2: 本周数据汇总

**文件**：`src/components/Dashboard/WeekSummary.tsx`

**功能要求**：
1. 显示本周累计各分类时长
2. 显示日均值
3. 简单的柱状图或进度条对比
4. 可以按周查看（本周/上周切换，MVP 先只做本周）

**数据计算**：
```typescript
const weekStats = calculateWeeklyStats(getWeekEntries())
```

**使用组件**：
- Card (来自 Agent 1)
- ProgressBar (来自 Agent 1)
- Recharts（如果需要图表）

---

### Task 2.3: 分类逻辑验证

**验证内容**：
1. ✅ 求职时间包含碎片化记录（≥1 分钟即可）
2. ✅ 观赛时间和分析时间分开记录
3. ✅ 睡眠记录按自然日归属（凌晨 0-6 点算前一天）

**边界情况测试**：
- 跨天记录处理
- 负时长或零时长
- 同一天多次记录同一分类

---

## ✅ 完成标准

### 功能标准
- [ ] 用户可以记录一天的所有活动（开始/停止/补录）
- [ ] 今日/本周数据准确显示
- [ ] 移动端显示正常（至少 375px）
- [ ] 数据刷新后不丢失

### 代码标准
- [ ] 代码通过 ESLint 检查
- [ ] 所有 TypeScript 类型定义完整
- [ ] 关键逻辑有注释
- [ ] 无 console.log

### 文档标准
- [ ] 输出完成报告到 `/Users/liuyifei/PycharmProjects/LifeBalance/AGENT_3_REPORT.md`
- [ ] 更新 SPRINT_1.md，标记 Task 2.2, 2.3, 3.1, 3.2 为"已完成"
- [ ] 报告包含：
  - 完成了哪些文件
  - 关键实现决策
  - 遇到的困难
  - 给 Agent 4（QA）的建议
  - 下一步建议

---

## ⚠️ 注意事项

1. **优先功能实现**：样式可以后续优化，先把核心功能跑通
2. **遵循数据层设计**：严格参考 DATA_LAYER_DESIGN.md 的接口定义
3. **使用基础组件**：优先使用 Agent 1 创建的组件（Button, Card, Modal, ProgressBar）
4. **移动端适配**：确保 375px 宽度下可用
5. **渐进式实现**：如果时间不够，优先完成 TimeTracker 和 TodaySummary，WeekSummary 可以延后

---

## 🚀 开始工作

1. 先阅读所有参考文档
2. 实现 TypeScript 类型定义
3. 实现 LocalStorage 数据层
4. 实现状态管理
5. 实现 UI 组件
6. 测试并输出完成报告

祝顺利！🎯
