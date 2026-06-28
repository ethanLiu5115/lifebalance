# Agent 6 - Sprint 1 收尾优化任务

## 🎯 任务目标

实现两个用户反馈的关键功能：
1. 撤销录入功能（删除记录）
2. 比赛分析时间上限机制

## 📋 前置条件

- ✅ Sprint 1 核心功能已完成
- ✅ Bug 修复完成（Agent 5）
- ✅ 开发服务器运行中（http://localhost:5174）

## 📚 参考文档

1. **Sprint 1 任务清单**：/Users/liuyifei/PycharmProjects/LifeBalance/SPRINT_1.md
2. **数据层设计**：/Users/liuyifei/PycharmProjects/LifeBalance/DATA_LAYER_DESIGN.md
3. **PRD**：/Users/liuyifei/PycharmProjects/LifeBalance/PRD.md
4. **用户反馈**：/Users/liuyifei/PycharmProjects/LifeBalance/FEATURE_DISCUSSION.md

## 🔨 核心任务

### 任务 1：撤销录入功能

#### 1.1 时间轴视图添加删除按钮
**文件**：`src/components/TimeTracker/TimelineView.tsx`

**功能要求**：
- 每条记录右侧添加删除按钮（🗑️ 图标）
- 点击删除按钮 → 弹出确认对话框
- 确认后删除记录并刷新数据

**使用组件**：Modal, Button（来自 Agent 1）

#### 1.2 实现删除逻辑
**修改文件**：`src/store/timeStore.ts`

**添加函数**：
```typescript
deleteEntry: (id: string) => void
```

**删除后**：
- 从 LocalStorage 移除
- 更新状态
- 刷新今日看板

---

### 任务 2：比赛分析时间上限机制

#### 2.1 修改数据模型
**文件**：`src/types/index.ts`

**修改内容**：
- `worldcup_analysis` 从 `target` 改为 `limit`
- 或者添加新字段：`limit: number`（每日上限）

**示例**：
```typescript
interface Category {
  id: string
  name: string
  icon: string
  target?: number      // 目标（用于求职、睡眠等）
  limit?: number       // 上限（用于比赛分析）
  unit: string         // 'minutes' | 'count'
}
```

#### 2.2 实现额度检查逻辑
**文件**：`src/lib/queries.ts`

**添加函数**：
```typescript
getAnalysisLimitRemaining(date: Date): number
// 返回：今日分析额度还剩多少分钟

isAnalysisLimitExceeded(date: Date): boolean
// 返回：是否超过今日上限
```

#### 2.3 更新今日看板显示
**文件**：`src/components/Dashboard/TodaySummary.tsx`

**显示方式**：
- **额度充足（>30分钟）**：🟢 绿色进度条，"今日额度还剩 X 分钟"
- **额度中等（10-30分钟）**：🟡 黄色提醒，"今日额度还剩 X 分钟"
- **额度不足（<10分钟）**：🔴 红色警告，"额度即将用完，还剩 X 分钟"
- **额度用完（=0分钟）**：显示"今日分析额度已用完"

**进度条设计**：
- 进度 = (已用 / 上限) × 100%
- 颜色根据剩余额度动态变化

---

## ✅ 完成标准

- [ ] 可以删除任意时间记录
- [ ] 删除前有确认提示
- [ ] 分析时间上限机制正确运行
- [ ] 今日看板显示额度剩余
- [ ] 代码通过 ESLint
- [ ] 构建成功
- [ ] 输出完成报告到 `AGENT_6_REPORT.md`

## ⏱️ 时间估计

- 撤销录入功能：1-2 小时
- 分析时间上限：2-3 小时
- **总计**：3-5 小时

---

## 🚀 开始工作

1. 先阅读参考文档
2. 实现撤销录入功能
3. 实现分析时间上限机制
4. 测试并输出完成报告

祝顺利！🎯
