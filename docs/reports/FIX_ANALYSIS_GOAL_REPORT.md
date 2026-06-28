# Fix Analysis: 分析时间不应作为达标项

## 问题概述

分析时间（worldcupAnalysis）是"娱乐"性质的指标，具有"上限"概念（最多60分钟），不应该与求职、睡眠、健身等"目标"放在一起进行达标统计。

## 修复方案

### 1. 修改 DailyGoalStatus 类型

**文件**：`src/lib/goalEngine.ts` (第34行)

**变更**：
- 移除了 `'worldcupAnalysis'` 从 `category` 联合类型
- `DailyGoalStatus.category` 现在仅为 `'job' | 'sleep' | 'fitness'`

### 2. 修改 getDailyGoalStatus() 函数

**文件**：`src/lib/goalEngine.ts` (第354-387行)

**变更**：
- 将 `categories` 数组从 `['job', 'sleep', 'fitness', 'worldcupAnalysis']` 改为 `['job', 'sleep', 'fitness']`
- 移除了 `worldcupAnalysis` 的 `case` 分支及其相关逻辑
- 函数现在只返回 3 个分类的目标状态

### 3. 修改 GoalVisualization.tsx（7天打卡视图）

**文件**：`src/components/Charts/GoalVisualization.tsx` (第87-92行)

**变更**：
- 移除了分析分类（`{ id: 'analysis', label: '分析', category: 'worldcupAnalysis' }`）
- 7天达标打卡视图现在只显示求职、睡眠、健身 3 个分类

### 4. 修改 GoalProgress.tsx（目标进度）

**文件**：`src/components/GoalProgress/GoalProgress.tsx` (第218-248行)

**变更**：
- 简化了分类数据映射逻辑
- 移除了针对 `worldcupAnalysis` 的过滤和类型保护
- 现在直接映射 `todayStatus`（已不包含分析分类）

## 验证结果

### ✅ TypeScript 编译通过
```
✓ built in 676ms
```

### ✅ ESLint 检查通过
```
(no errors)
```

### ✅ 单元测试通过
- `src/test/goalEngine.test.ts`: 32 tests passed
- `src/test/goalProgress.test.tsx`: 9 tests passed
- `src/test/weekSummary.test.ts`: 6 tests passed

## 保留分析时间的展示

分析时间仍作为"上限"指标在其他地方单独展示，符合"不参与达标统计但作为重要指标"的设计：

- **今日看板**：通过 `getWorldcupAnalysisDailyTarget()` 显示每日分析时间上限
- **本周看板**：在 `WeekSummary.tsx` 中显示分析总时长和日均值，目标为每日上限 × 7

这样既满足了"分析时间不应作为达标项"的要求，又保留了其作为"上限"监控的重要功能。

## 完成标准确认

- [x] DailyGoalStatus.category 不再包含 'worldcupAnalysis'
- [x] getDailyGoalStatus() 只返回 3 个分类（job, sleep, fitness）
- [x] 7天达标打卡只显示 3 个分类
- [x] 目标进度只显示 3 个分类
- [x] 分析时间仍作为"上限"在今日/本周看板展示
- [x] ESLint 0 errors
- [x] TypeScript 编译通过
