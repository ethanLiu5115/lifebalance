# 柱状图页面重构报告

## 📋 任务概述

将柱状图页面（GoalVisualization）重构为"7天达标打卡"视图，符合用户反馈 #33 的要求。

**参考文档：**
- 用户反馈：`docs/prd/USER_FEEDBACK.md` #33
- 任务计划：`docs/tasks/TASK_SPRINT2_PLUS_REFACTOR.md`

---

## ✅ 已完成改动

### 1. 扩展 `getDailyGoalStatus()` 支持分析分类

**文件：** `src/lib/goalEngine.ts`

- **修改 DailyGoalStatus 类型**：category 增加 `'worldcupAnalysis'`
- **扩展 getDailyGoalStatus 函数**：
  - 添加 `'worldcupAnalysis'` case
  - 分析时间达标逻辑：实际时长 ≤ 每日上限
  - 使用 `DailyGoalStorage.getByDate()` 获取每日上限
- **修复导入**：添加 `UserSettingsStorage` 导入
- **修复 no-case-declarations**：为 `worldcupAnalysis` case 块添加花括号作用域

### 2. 重构 GoalVisualization 组件

**文件：** `src/components/Charts/GoalVisualization.tsx`

- **完全移除柱状图**：删除 `GoalBarChart` 的使用
- **实现 7 天打卡视图**：
  - 获取本周 7 天（周一到周日）
  - 调用 `getDailyGoalStatus()` 获取每天状态
  - 显示 4 个分类：求职、睡眠、健身、分析
- **UI 设计**：
  - 每日状态使用 ✅/❌/⬜ 图标
  - 悬停显示详情（实际 vs 目标）
  - 达标率概览卡片
  - 本周数据总览
- **响应式设计**：表格横向滚动，适配移动端

### 3. 适配 GoalProgress 组件

**文件：** `src/components/GoalProgress/GoalProgress.tsx`

- **过滤分析分类**：`getDailyGoalStatus()` 现在返回 4 个分类，但 GoalProgress 只显示有明确目标的分类（job, sleep, fitness）
- **修复类型推断**：使用类型谓词确保 TypeScript 正确推断过滤后的类型

### 4. 修复预存 Bug

**文件：** `src/components/GoalConfig/GoalConfig.tsx`

- 删除重复的 JSX 代码（第 300-302 行）

---

## 📊 完成标准检查

- ✅ **显示 7 天打卡视图**：已实现
- ✅ **4 个分类（移除观赛）**：求职、睡眠、健身、分析
- ✅ **每天显示达标状态（✅/❌/⬜）**：已实现
- ✅ **响应式设计**：使用 `overflow-x-auto` 和响应式布局
- ✅ **ESLint 0 errors**：`npm run lint` 通过（0 errors, 0 warnings）
- ✅ **TypeScript 编译通过**：`npm run build` 成功

---

## 🎯 实现细节

### 数据获取

```typescript
// 获取本周每天的状态
const calculateWeekCheckinData = (): WeekCheckinData => {
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const days: DayStatus[] = [];

  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const statuses = getDailyGoalStatus(dateStr); // 获取4个分类状态
    days.push({ date: dateStr, dayLabel, statuses });
  }

  return {
    categories: [
      { id: 'job', label: '求职', category: 'job' },
      { id: 'sleep', label: '睡眠', category: 'sleep' },
      { id: 'fitness', label: '健身', category: 'fitness' },
      { id: 'analysis', label: '分析', category: 'worldcupAnalysis' },
    ],
    days,
  };
};
```

### 分析分类达标逻辑

```typescript
case 'worldcupAnalysis': {
  const dailyGoal = DailyGoalStorage.getByDate(date);
  const limit = dailyGoal?.worldcupAnalysisLimit || 60;
  target = limit;
  actual = getActualDuration(date, 'worldcup_analysis');
  isMet = actual <= limit; // 不超过上限即达标
  break;
}
```

### 状态显示

| 状态 | 图标 | 背景色 |
|------|------|--------|
| 达标 | ✅ | 绿色背景 `bg-green-50` |
| 未达标 | ❌ | 红色背景 `bg-red-50` |
| 无数据 | ⬜ | 灰色背景 `bg-gray-50` |

---

## 🔧 技术债务 & 注意事项

### 1. GoalProgress 组件过滤

- `GoalProgress`（今日进度卡片）现在过滤掉了 `worldcupAnalysis`
- 原因：分析是"上限"概念，不应显示为"目标进度"
- 如需显示分析进度，可单独实现

### 2. getDailyGoalStatus 扩展

- 函数现在返回 4 个分类
- 调用方需要适配（如 GoalProgress 已适配）
- 未来新组件使用该函数时注意过滤或处理 worldcupAnalysis

### 3. 预存问题

- GoalConfig 存在重复 JSX（已修复）
- WeekSummary 和 TimeTracker 可能有其他预存问题（未在此任务中处理）

---

## 📁 修改文件清单

| 文件 | 修改类型 | 描述 |
|------|---------|------|
| `src/lib/goalEngine.ts` | 扩展 | 支持 worldcupAnalysis 分类 |
| `src/components/Charts/GoalVisualization.tsx` | 重构 | 替换柱状图为打卡视图 |
| `src/components/GoalProgress/GoalProgress.tsx` | 适配 | 过滤分析分类 |
| `src/components/GoalConfig/GoalConfig.tsx` | Bug 修复 | 删除重复 JSX |

---

## ✨ 验证

```bash
# TypeScript 编译
npm run build  # ✅ 成功

# ESLint 检查
npm run lint   # ✅ 0 errors, 0 warnings

# 手动测试建议
# 1. 打开应用，进入"柱状图"标签页
# 2. 确认显示 7 天打卡表格
# 3. 确认显示 4 个分类（无观赛）
# 4. 确认每天状态图标正确
# 5. 确认刷新按钮和自动刷新工作正常
```

---

**报告生成时间：** 2026-06-28  
**重构版本：** GoalVisualization 2.0.0
