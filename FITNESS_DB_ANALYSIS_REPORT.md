# 健身数据结构分析报告

**创建时间**：2026-06-28
**分析范围**：健身相关的数据结构、查询逻辑和数据不一致问题
**报告类型**：数据分析与重构方案设计

---

## 📋 执行摘要

通过对 `src/types/index.ts`、`src/lib/queries.ts`、`src/components/Dashboard/*` 等文件的全面分析，发现了**严重的数据不一致问题**：

### 核心问题
健身数据在系统中同时使用**时长（分钟）**和**次数（次）**两种单位，导致统计逻辑混乱：

- ✅ **次数统计**：`fitnessCount`（正确）
- ⚠️ **时长统计**：`breakdown['fitness']` 和 `totals.fitness`（**不应该存在**）
- ❌ **总时长计算**：包含健身时长（**错误**）

### 影响范围
- **今日总时长**：错误地包含了健身时长
- **本周总时长**：错误地包含了健身时长
- **周统计 totals.fitness**：记录的是时长而非次数
- **测试用例**：期望 fitness 按时长统计（需要更新）

---

## 1. 当前数据结构分析

### 1.1 TimeEntry 实体

**位置**：`src/types/index.ts:51-78`

```typescript
export interface TimeEntry {
  id: string;
  category: TimeCategory;
  startTime: string;
  endTime: string;
  duration: number;        // 持续时间（分钟）
  note?: string;
  fitnessMode?: FitnessMode; // 'strength' | 'cardio'
  createdAt: string;
  updatedAt: string;
}
```

**分析**：
- ✅ `duration` 字段**必须存在**，用于计算时间差
- ✅ 健身记录也有 `duration`，这是正常的（录入时计算）
- ⚠️ **问题**：`duration` 被错误地计入 `breakdown['fitness']` 和总时长

---

### 1.2 DailyGoal 实体

**位置**：`src/types/index.ts:93-138`

```typescript
export interface DailyGoal {
  date: string;
  jobTarget: number;         // 分钟
  sleepTarget: number;       // 分钟
  fitnessTarget: number;     // **次数（次）**
  actualJob: number;         // 分钟
  actualSleep: number;       // 分钟
  actualFitness: number;     // **次数（次）**
  isGoalMet: {
    job: boolean;
    sleep: boolean;
    fitness: boolean;
  };
}
```

**分析**：
- ✅ **正确**：`fitnessTarget` 和 `actualFitness` 都使用**次数**作为单位
- ✅ 目标判断逻辑：`fitnessCount >= fitnessTarget`（次数比较）

---

### 1.3 DailyStats 实体

**位置**：`src/types/index.ts:357-370`

```typescript
export interface DailyStats {
  date: string;
  totalEntries: number;
  totalDuration: number;     // **总时长（分钟），包含 fitness 时长**
  breakdown: {
    [category in TimeCategory]: number;  // **所有类别都记录时长（分钟）**
  };
  fitnessCount: number;      // **健身次数（次）**
  goalsMet: {
    job: boolean;
    sleep: boolean;
    fitness: boolean;
  };
}
```

**分析**：
- ✅ `fitnessCount`：正确记录健身**次数**
- ⚠️ `breakdown['fitness']`：记录健身**时长**（**不应该**）
- ❌ `totalDuration`：包含健身时长（**错误**）

**设计意图**（从注释推断）：
- 类型定义第364行注释：`fitnessCount: number; // 健身次数（仅 fitness 类别有效）`
- 表明设计者意图是**次数**和**时长**分开记录

---

### 1.4 WeeklyStats 实体

**位置**：`src/types/index.ts:375-389`

```typescript
export interface WeeklyStats {
  startDate: string;
  endDate: string;
  dailyStats: DailyStats[];
  totals: {
    job: number;             // 分钟
    sleep: number;           // 分钟
    fitness: number;         // **分钟（错误，应该是次数）**
    worldcupWatch: number;   // 分钟
    worldcupAnalysis: number; // 分钟
  };
  fitnessCompletionRate: number; // 0-1
  jobGoalMetDays: number;
  sleepGoalMetDays: number;
}
```

**分析**：
- ❌ `totals.fitness`：记录的是**时长（分钟）**，但应该是**次数**
- ✅ `fitnessCompletionRate`：基于 `fitnessCount` 计算（正确）

---

### 1.5 UserSettings 实体

**位置**：`src/types/index.ts:292-325`

```typescript
export interface UserSettings {
  fitnessTargetPerWeek: number;  // ✅ **每周次数（次/周，默认 5）**
}
```

**分析**：
- ✅ **正确**：目标是**次数/周**，不是时长

---

## 2. 数据查询逻辑分析

### 2.1 calculateDailyStats

**位置**：`src/lib/queries.ts:112-147`

```typescript
export function calculateDailyStats(date?: string): DailyStats {
  const entries = getTodayEntries(targetDate);
  const breakdown = { job: 0, sleep: 0, fitness: 0, ... };

  let fitnessCount = 0;

  entries.forEach((entry) => {
    breakdown[entry.category] += entry.duration;  // ⚠️ fitness 也累加时长
    if (entry.category === 'fitness') {
      fitnessCount++;                             // ✅ fitnessCount 正确统计次数
    }
  });

  return {
    totalDuration: Object.values(breakdown).reduce((sum, val) => sum + val, 0), // ❌ 包含 fitness 时长
    breakdown,                                          // ⚠️ breakdown['fitness'] 有时长
    fitnessCount,                                       // ✅ 次数正确
  };
}
```

**问题识别**：
1. ⚠️ 第129行：`breakdown[entry.category] += entry.duration` 对 fitness 也累加时长
2. ❌ 第138行：`totalDuration` 包含 fitness 时长
3. ✅ 第131行：`fitnessCount` 正确统计次数

**实际影响**：
- `breakdown['fitness']` = 健身记录的总时长（分钟）
- `totalDuration` = 求职 + 睡眠 + **健身** + 观赛 + 分析（分钟）

---

### 2.2 calculateWeeklyStats

**位置**：`src/lib/queries.ts:156-259`

```typescript
export function calculateWeeklyStats(): WeeklyStats {
  // ...

  dayEntries.forEach((e) => {
    dayStats.breakdown[e.category] += e.duration;    // ⚠️ fitness 累加时长
    totals.fitness += e.category === 'fitness' ? e.duration : 0; // ❌ totals.fitness 记录时长
    if (e.category === 'fitness') {
      dayFitnessCount++;                              // ✅ 次数正确
    }
  });

  dayStats.fitnessCount = dayFitnessCount;

  // ...
  totals.fitness; // ❌ 这是时长，不是次数
}
```

**问题识别**：
1. ⚠️ 第217行：`breakdown[e.category] += e.duration` 对 fitness 累加时长
2. ❌ 第220行：`totals.fitness` 累加的是**时长**而非**次数**
3. ✅ 第224-226行：`dayFitnessCount` 正确统计次数

---

### 2.3 checkGoalMet

**位置**：`src/lib/queries.ts:437-467`

```typescript
export function checkGoalMet(date: string): boolean {
  const fitnessCount = entries.filter((e) => e.category === 'fitness').length; // ✅ 次数

  const fitnessMet = fitnessCount >= goal.fitnessTarget; // ✅ 次数比较

  return jobMet && sleepMet && fitnessMet;
}
```

**分析**：
- ✅ **正确**：使用 `fitnessCount`（次数）与 `fitnessTarget` 比较

---

### 2.4 updateDailyGoal

**位置**：`src/lib/queries.ts:474-517`

```typescript
export function updateDailyGoal(date?: string): void {
  const stats = calculateDailyStats(targetDate);

  goal.actualJob = stats.breakdown.job;           // ✅ 求职时长（分钟）
  goal.actualSleep = stats.breakdown.sleep;       // ✅ 睡眠时长（分钟）
  goal.actualFitness = stats.fitnessCount;        // ✅ 健身次数（次）← 显式使用 fitnessCount
  goal.actualWorldcupWatch = stats.breakdown.worldcup_watch;
  goal.actualWorldcupAnalysis = stats.breakdown.worldcup_analysis;

  goal.isGoalMet.fitness = goal.actualFitness >= goal.fitnessTarget; // ✅ 次数比较
}
```

**分析**：
- ✅ **正确**：`actualFitness = stats.fitnessCount`（显式使用次数）
- ✅ 目标判断逻辑正确

---

### 2.5 getActualDuration（goalEngine.ts）

**位置**：`src/lib/goalEngine.ts:182-207`

```typescript
function getActualDuration(date: string, category: ...): number {
  let fitnessCount = 0;

  entries.forEach((entry) => {
    if (entry.category === category) {
      if (category === 'fitness') {
        fitnessCount++;              // ✅ 计数
      } else {
        totalMinutes += entry.duration; // ✅ 累加时长
      }
    }
  });

  return category === 'fitness' ? fitnessCount : totalMinutes; // ✅ 次数 vs 时长
}
```

**分析**：
- ✅ **正确**：fitness 返回次数，其他类别返回时长

---

### 2.6 组件显示逻辑

#### TodaySummary 组件

**位置**：`src/components/Dashboard/TodaySummary.tsx`

**总时长计算**（第121-124行）：
```typescript
const totalDuration = Object.values(stats.breakdown).reduce(
  (sum, val) => sum + val,
  0
); // ❌ 包含 fitness 时长
```

**分类显示**（第245-348行）：
```typescript
const duration = stats.breakdown[category.id];        // fitness 获取 breakdown 的时长
const count = category.id === 'fitness' ? stats.fitnessCount : 0; // fitness 获取次数
const displayValue = category.unit === 'count' ? count : duration; // fitness 显示次数

// fitness 特殊处理：
// - displayActual = `${totalFitnessCount}次`
// - 进度条基于次数计算
```

**问题**：
- ❌ `totalDuration` 包含 fitness 时长
- ✅ fitness 卡片显示次数（`fitnessCount`）
- ⚠️ **不一致**：总时长包含健身，但卡片不显示健身时长

---

#### WeekSummary 组件

**位置**：`src/components/Dashboard/WeekSummary.tsx`

**总时长计算**（第139-142行）：
```typescript
const totalDuration = Object.values(weekStats.totals).reduce(
  (sum: number, val: number) => sum + val,
  0
); // ❌ 包含 totals.fitness（时长）
```

**fitness 卡片**（第225-244行）：
```typescript
const totalFitnessCount = weekStats.dailyStats.reduce(
  (sum, day) => sum + day.fitnessCount,
  0
); // ✅ 基于 fitnessCount 统计次数

const weeklyTargetCount = category.target;
displayActual = `${totalFitnessCount}次`;
```

**问题**：
- ❌ `totalDuration` 包含 `totals.fitness`（时长）
- ✅ fitness 卡片显示次数（`fitnessCount`）

---

## 3. 问题识别与影响评估

### 3.1 数据不一致问题汇总

| 问题 | 严重程度 | 影响范围 | 当前状态 |
|------|---------|---------|---------|
| **breakdown['fitness'] 记录时长** | 🟡 中等 | 查询逻辑、组件显示 | 存在 |
| **totalDuration 包含 fitness 时长** | 🔴 严重 | 今日/本周总时长显示 | 存在 |
| **totals.fitness 记录时长** | 🔴 严重 | 周统计、本周总时长 | 存在 |
| **测试用例期望 fitness 按时长** | 🟡 中等 | 测试准确性 | 存在 |
| **历史数据中的 fitness 时长** | 🟢 轻微 | 数据一致性 | 存在 |

---

### 3.2 具体问题详情

#### 问题 1：今日/本周总时长包含健身时长

**描述**：
- `calculateDailyStats` 的 `totalDuration` 包含 `breakdown['fitness']`
- `calculateWeeklyStats` 的 `totalDuration` 包含 `totals.fitness`
- `TodaySummary` 和 `WeekSummary` 显示的总时长都包含健身

**影响**：
- 用户看到的总时长比实际工作/学习时长多
- 例如：健身 30 分钟 + 求职 120 分钟 → 显示 150 分钟（实际应为 120 分钟）

**示例**：
```
用户录入：
- 求职：120分钟
- 健身：30分钟

当前显示：
- 今日总时长：150分钟 ❌

应该显示：
- 今日总时长：120分钟 ✅
- 健身次数：1次
```

---

#### 问题 2：breakdown['fitness'] 记录时长但未被正确使用

**描述**：
- `breakdown['fitness']` 被计算并存储，但在**所有显示逻辑中都被忽略**
- 组件统一使用 `fitnessCount`（次数）来显示健身数据

**影响**：
- 数据冗余，容易造成混淆
- 开发者可能误以为 `breakdown['fitness']` 会被使用

---

#### 问题 3：totals.fitness 记录时长而非次数

**描述**：
- `WeeklyStats.totals.fitness` 记录的是**时长（分钟）**
- 但 `WeekSummary` 组件使用的是 `dailyStats[].fitnessCount` 的总和

**影响**：
- `totals.fitness` 字段与实际显示数据不一致
- 可能导致未来开发者的误解

---

#### 问题 4：测试用例期望错误

**位置**：`src/test/verify-today-summary.ts`

**测试 3**（第101-133行）：
```typescript
TimeEntryStorage.add({
  category: 'fitness',
  duration: 30, // 健身 30 分钟
});

const multiStats = calculateDailyStats();
console.log('✓ 健身时长:', multiStats.breakdown.fitness, '分钟（目标 30 分钟）');
console.log('✓ 健身达标:', multiStats.breakdown.fitness >= 30 ? '✅' : '❌'); // ❌ 错误
```

**问题**：
- 测试期望 `breakdown.fitness >= 30` 判断达标
- 但实际应该用 `fitnessCount >= fitnessTarget` 判断
- **当前代码能通过测试，但测试逻辑是错误的**

---

### 3.3 数据流分析

```
用户录入健身记录
  ↓
TimeEntry { duration: 30, category: 'fitness' }
  ↓
calculateDailyStats()
  ├─ breakdown['fitness'] += 30  ⚠️ 累加时长
  ├─ fitnessCount++              ✅ 累加次数
  └─ totalDuration += 30         ❌ 计入总时长
  ↓
TodaySummary 组件
  ├─ totalDuration = 150（包含健身30分钟）❌
  ├─ fitness 卡片显示 "1次" ✅
  └─ 总时长显示 "150分钟" ❌
```

---

## 4. 重构方案设计

### 方案对比总览

| 维度 | 保守方案（推荐） | 激进方案（不推荐） |
|------|----------------|-------------------|
| **改动范围** | 中等（3-4个文件） | 大（类型+查询+组件+测试） |
| **风险** | 🟢 低 | 🟡 中 |
| **数据迁移** | ❌ 不需要 | ✅ 需要迁移历史数据 |
| **实施时间** | 2-3小时 | 4-6小时 |
| **代码兼容性** | ✅ 保持兼容 | ⚠️ 破坏性变更 |
| **彻底性** | 🟡 部分解决 | ✅ 彻底解决 |

---

### 方案 A：保守方案（推荐）

#### 设计思路

**核心原则**：最小化改动，保持现有数据结构，仅在计算逻辑层面修复

**关键决策**：
1. ✅ **保留** `TimeEntry.duration`（录入时计算，但不显示）
2. ✅ **保留** `DailyStats.breakdown['fitness']`（保持接口兼容）
3. ❌ **修改计算逻辑**：`breakdown['fitness'] = 0`（不记录时长）
4. ❌ **修改总时长计算**：排除 fitness 时长
5. ✅ **保留** `fitnessCount`（次数统计保持不变）

#### 具体改动

##### 改动 1：calculateDailyStats

**文件**：`src/lib/queries.ts`

**修改前**：
```typescript
entries.forEach((entry) => {
  breakdown[entry.category] += entry.duration;
  if (entry.category === 'fitness') {
    fitnessCount++;
  }
});

return {
  totalDuration: Object.values(breakdown).reduce((sum, val) => sum + val, 0),
  breakdown,
  fitnessCount,
};
```

**修改后**：
```typescript
entries.forEach((entry) => {
  if (entry.category === 'fitness') {
    fitnessCount++;
    // breakdown['fitness'] = 0（不记录健身时长）
  } else {
    breakdown[entry.category] += entry.duration;
  }
});

return {
  totalDuration: Object.values(breakdown).reduce((sum, val) => sum + val, 0),
  breakdown, // { fitness: 0, job: 120, sleep: 300, ... }
  fitnessCount,
};
```

**影响**：
- ✅ `breakdown['fitness']` 始终为 0
- ✅ `totalDuration` 不包含健身时长
- ✅ `fitnessCount` 正常统计次数

---

##### 改动 2：calculateWeeklyStats

**文件**：`src/lib/queries.ts`

**修改前**：
```typescript
dayEntries.forEach((e) => {
  dayStats.breakdown[e.category] += e.duration;
  totals.job += e.category === 'job' ? e.duration : 0;
  totals.sleep += e.category === 'sleep' ? e.duration : 0;
  totals.fitness += e.category === 'fitness' ? e.duration : 0; // ❌ 时长
  // ...
});
```

**修改后**：
```typescript
dayEntries.forEach((e) => {
  if (e.category === 'fitness') {
    dayFitnessCount++;
    // dayStats.breakdown['fitness'] = 0
    // totals.fitness 不累加时长
  } else {
    dayStats.breakdown[e.category] += e.duration;

    // 累加到 totals
    if (e.category === 'worldcup_watch') {
      totals.worldcupWatch += e.duration;
    } else if (e.category === 'worldcup_analysis') {
      totals.worldcupAnalysis += e.duration;
    } else {
      totals[e.category] += e.duration;
    }
  }
});

// totals.fitness 改为记录次数
totals.fitness = dailyStats.reduce((sum, day) => sum + day.fitnessCount, 0);
```

**影响**：
- ✅ `totals.fitness` 改为记录**次数**（与组件显示逻辑一致）
- ✅ `dayStats.breakdown['fitness']` 始终为 0

---

##### 改动 3：TodaySummary 组件

**文件**：`src/components/Dashboard/TodaySummary.tsx`

**修改前**：
```typescript
const totalDuration = Object.values(stats.breakdown).reduce(
  (sum, val) => sum + val,
  0
); // 包含 fitness（虽然 breakdown['fitness'] 被修改为 0，但代码意图不清晰）
```

**修改后**（可选，增强可读性）：
```typescript
const totalDuration = Object.entries(stats.breakdown)
  .filter(([category]) => category !== 'fitness')
  .reduce((sum, [, val]) => sum + val, 0);
```

**影响**：
- ✅ 代码意图更清晰（显式排除 fitness）

---

##### 改动 4：WeekSummary 组件

**文件**：`src/components/Dashboard/WeekSummary.tsx`

**修改前**：
```typescript
const totalDuration = Object.values(weekStats.totals).reduce(
  (sum: number, val: number) => sum + val,
  0
); // 包含 totals.fitness
```

**修改后**（可选）：
```typescript
const totalDuration = Object.entries(weekStats.totals)
  .filter(([category]) => category !== 'fitness')
  .reduce((sum: number, [, val]) => sum + val, 0);
```

**影响**：
- ✅ 代码意图更清晰

---

#### 保守方案优势

1. ✅ **改动最小**：仅修改 2-3 个核心函数
2. ✅ **风险极低**：不修改数据结构，不破坏现有 API
3. ✅ **向后兼容**：`breakdown['fitness']` 字段仍然存在（值为 0）
4. ✅ **快速实施**：2-3小时完成
5. ✅ **不破坏现有功能**：所有组件显示逻辑保持不变

#### 保守方案风险

1. ⚠️ **不完全一致**：`breakdown['fitness']` 仍然存在（虽然为 0）
2. ⚠️ **历史数据问题**：旧数据中的 `breakdown['fitness']` 可能有值，但不再使用

---

### 方案 B：激进方案（不推荐）

#### 设计思路

**核心原则**：彻底清除 fitness 时长相关的所有痕迹

**关键决策**：
1. ❌ **修改类型定义**：移除 `DailyStats.breakdown['fitness']`
2. ❌ **修改类型定义**：`WeeklyStats.totals.fitness` 改为次数
3. 🔄 **重写所有查询函数**：完全排除 fitness 时长
4. 🔄 **数据迁移**：清除历史数据中的 fitness 时长

#### 具体改动

##### 改动 1：修改类型定义

**文件**：`src/types/index.ts`

**DailyStats**：
```typescript
export interface DailyStats {
  date: string;
  totalEntries: number;
  totalDuration: number;
  breakdown: {
    job: number;
    sleep: number;
    worldcup_watch: number;
    worldcup_analysis: number;
    // ✅ 移除 fitness 字段
  };
  fitnessCount: number;
  goalsMet: { ... };
}
```

**WeeklyStats**：
```typescript
export interface WeeklyStats {
  // ...
  totals: {
    job: number;
    sleep: number;
    fitnessCount: number;  // ✅ 重命名为 fitnessCount
    worldcupWatch: number;
    worldcupAnalysis: number;
  };
  // ...
}
```

**影响**：
- ⚠️ **破坏性变更**：所有使用 `breakdown['fitness']` 的代码都需要修改
- ⚠️ 需要更新所有类型引用

---

##### 改动 2：数据迁移脚本

**需要迁移的数据**：
1. `DailyStats.breakdown['fitness']` → 清零
2. `WeeklyStats.totals.fitness` → 转换为次数（需要重新计算）

**迁移脚本示例**：
```typescript
// 迁移所有历史 DailyStats
const allDailyStats = localStorage.getItem('lifebalance_daily_stats');
if (allDailyStats) {
  const stats = JSON.parse(allDailyStats);
  Object.values(stats).forEach((day: any) => {
    day.breakdown.fitness = 0; // 清零
  });
  localStorage.setItem('lifebalance_daily_stats', JSON.stringify(stats));
}
```

**影响**：
- ⚠️ 需要编写、测试、执行数据迁移
- ⚠️ 迁移失败可能导致数据丢失

---

##### 改动 3：重写所有查询函数

**需要修改的函数**：
- `calculateDailyStats`
- `calculateWeeklyStats`
- `checkGoalMet`（部分逻辑）
- `updateDailyGoal`（保持不变）
- `getActualDuration`（保持不变）

**影响**：
- ⚠️ 改动范围大，容易引入新的 bug
- ⚠️ 需要充分测试

---

#### 激进方案优势

1. ✅ **彻底解决问题**：完全清除 fitness 时长的所有痕迹
2. ✅ **类型安全**：编译时就能发现错误用法
3. ✅ **代码更清晰**：数据结构与业务逻辑完全一致

#### 激进方案风险

1. ❌ **改动范围大**：涉及类型定义、查询函数、组件、测试
2. ❌ **需要数据迁移**：历史数据需要迁移脚本
3. ❌ **破坏性变更**：破坏现有 API，可能需要版本升级
4. ❌ **实施时间长**：4-6小时
5. ❌ **测试工作量大**：需要测试所有相关功能

---

## 5. 推荐方案

### 推荐：方案 A（保守方案）

#### 理由

1. **风险收益比最优**：
   - 改动最小，风险极低
   - 解决核心问题（总时长计算）
   - 实施快速（2-3小时）

2. **满足业务需求**：
   - ✅ 总时长不再包含健身时长
   - ✅ fitnessCount 正常统计次数
   - ✅ 组件显示逻辑保持不变
   - ✅ 目标判断逻辑保持不变

3. **向后兼容**：
   - ✅ 不修改数据结构
   - ✅ 不破坏现有 API
   - ✅ 历史数据无需迁移

4. **可后续优化**：
   - 可以在后续版本中再考虑激进方案
   - 当前版本快速修复核心问题

---

### 实施步骤

#### Step 1：修改 calculateDailyStats

**文件**：`src/lib/queries.ts`

**代码变更**：
```typescript
entries.forEach((entry) => {
  if (entry.category === 'fitness') {
    fitnessCount++;
    // fitness 不计入 breakdown 和 totalDuration
  } else {
    breakdown[entry.category] += entry.duration;
  }
});
```

**验证**：
- ✅ `breakdown['fitness'] === 0`
- ✅ `totalDuration` 不包含 fitness 时长
- ✅ `fitnessCount` 正确统计

---

#### Step 2：修改 calculateWeeklyStats

**文件**：`src/lib/queries.ts`

**代码变更**：
```typescript
dayEntries.forEach((e) => {
  if (e.category === 'fitness') {
    dayFitnessCount++;
    // fitness 不计入 dayStats.breakdown 和 totals
  } else {
    dayStats.breakdown[e.category] += e.duration;

    // 累加到 totals
    if (e.category === 'worldcup_watch') {
      totals.worldcupWatch += e.duration;
    } else if (e.category === 'worldcup_analysis') {
      totals.worldcupAnalysis += e.duration;
    } else {
      totals[e.category] += e.duration;
    }
  }
});

// totals.fitness 改为记录次数
totals.fitness = dailyStats.reduce((sum, day) => sum + day.fitnessCount, 0);
```

**验证**：
- ✅ `totals.fitness` 记录的是**次数**
- ✅ `dayStats.breakdown['fitness'] === 0`

---

#### Step 3：（可选）优化组件代码

**TodaySummary.tsx**（第121-124行）：
```typescript
// 改为显式排除 fitness（增强可读性）
const totalDuration = Object.entries(stats.breakdown)
  .filter(([cat]) => cat !== 'fitness')
  .reduce((sum, [, val]) => sum + val, 0);
```

**WeekSummary.tsx**（第139-142行）：
```typescript
// 改为显式排除 fitness
const totalDuration = Object.entries(weekStats.totals)
  .filter(([cat]) => cat !== 'fitness')
  .reduce((sum: number, [, val]) => sum + val, 0);
```

**注意**：这两个改动是**可选的**，因为 Step 1 和 Step 2 已经确保了 `breakdown['fitness'] === 0` 和 `totals.fitness` 是次数，总时长计算已经是正确的。

---

#### Step 4：更新测试用例

**文件**：`src/test/verify-today-summary.ts`

**测试 3** 修改（第101-133行）：
```typescript
// 修改前
console.log('✓ 健身时长:', multiStats.breakdown.fitness, '分钟（目标 30 分钟）');
console.log('✓ 健身达标:', multiStats.breakdown.fitness >= 30 ? '✅' : '❌');

// 修改后
console.log('✓ 健身次数:', multiStats.fitnessCount, '次（目标 1 次）');
console.log('✓ 健身达标:', multiStats.fitnessCount >= 1 ? '✅' : '❌');
```

**验证**：
- ✅ 测试逻辑与实际业务逻辑一致
- ✅ 测试用例能正确验证功能

---

#### Step 5：测试验证

**测试场景**：
1. ✅ **空数据场景**：fitnessCount = 0, breakdown['fitness'] = 0, totalDuration = 0
2. ✅ **单条健身记录**：fitnessCount = 1, breakdown['fitness'] = 0, totalDuration 不包含健身时长
3. ✅ **混合数据**：求职 + 睡眠 + 健身 → totalDuration 只包含求职+睡眠
4. ✅ **周统计**：totals.fitness 记录次数，totalDuration 不包含健身时长
5. ✅ **目标判断**：fitnessCount >= fitnessTarget

---

## 6. 下一步行动建议

### 6.1 立即行动

**推荐**：**实施保守方案（方案 A）**

**理由**：
1. ✅ 快速修复核心问题（总时长计算）
2. ✅ 风险低，不影响现有功能
3. ✅ 实施时间短（2-3小时）

---

### 6.2 测试计划

**单元测试**：
- [ ] `calculateDailyStats`：
  - [ ] breakdown['fitness'] === 0
  - [ ] totalDuration 不包含 fitness 时长
  - [ ] fitnessCount 正确统计
- [ ] `calculateWeeklyStats`：
  - [ ] totals.fitness 记录次数
  - [ ] dayStats.breakdown['fitness'] === 0
  - [ ] weekly totalDuration 不包含 fitness

**集成测试**：
- [ ] TodaySummary 显示的总时长正确
- [ ] WeekSummary 显示的总时长正确
- [ ] 健身卡片显示次数（不显示时长）
- [ ] 目标判断逻辑正确

**回归测试**：
- [ ] 确保其他功能不受影响
- [ ] 检查 localStorage 中的数据格式

---

### 6.3 数据迁移（保守方案）

**结论**：**不需要数据迁移**

**理由**：
1. `breakdown['fitness']` 保留原值（虽然不再使用，但不影响功能）
2. `totals.fitness` 改为次数，但这是**新计算**的，不需要迁移旧数据
3. 历史数据中的 fitness 时长只是"沉睡"在存储中，不影响新计算

**注意**：
- 如果未来实施激进方案，再考虑清除历史数据

---

### 6.4 后续优化（可选）

#### 激进方案评估

**时机**：当前版本发布后，下一个大版本（v2.0）

**前提条件**：
1. ✅ 保守方案已实施并稳定运行
2. ✅ 用户反馈无问题
3. ✅ 有充足的时间进行测试和数据迁移

**实施前准备**：
1. 编写数据迁移脚本
2. 充分测试（单元测试 + 集成测试）
3. 准备回滚方案
4. 更新文档和用户说明

---

## 7. 附录

### 7.1 代码位置索引

| 文件 | 关键行 | 说明 |
|------|--------|------|
| `src/types/index.ts` | 51-78 | TimeEntry 实体 |
| `src/types/index.ts` | 93-138 | DailyGoal 实体 |
| `src/types/index.ts` | 357-370 | DailyStats 实体 |
| `src/types/index.ts` | 375-389 | WeeklyStats 实体 |
| `src/types/index.ts` | 292-325 | UserSettings 实体 |
| `src/lib/queries.ts` | 112-147 | calculateDailyStats |
| `src/lib/queries.ts` | 156-259 | calculateWeeklyStats |
| `src/lib/queries.ts` | 437-467 | checkGoalMet |
| `src/lib/queries.ts` | 474-517 | updateDailyGoal |
| `src/lib/goalEngine.ts` | 182-207 | getActualDuration |
| `src/components/Dashboard/TodaySummary.tsx` | 121-124 | totalDuration 计算 |
| `src/components/Dashboard/WeekSummary.tsx` | 139-142 | totalDuration 计算 |
| `src/test/verify-today-summary.ts` | 101-133 | 测试用例（需更新） |

---

### 7.2 数据结构对比

#### 保守方案修改后

**calculateDailyStats 返回值**：
```typescript
{
  date: '2026-06-28',
  totalEntries: 5,
  totalDuration: 210,            // ✅ 求职120 + 睡眠90 = 210（不含健身）
  breakdown: {
    job: 120,
    sleep: 90,
    fitness: 0,                  // ✅ 始终为0
    worldcup_watch: 0,
    worldcup_analysis: 0
  },
  fitnessCount: 1,              // ✅ 健身次数
  goalsMet: { ... }
}
```

**calculateWeeklyStats 返回值**：
```typescript
{
  startDate: '2026-06-23',
  endDate: '2026-06-29',
  dailyStats: [ ... ],
  totals: {
    job: 840,
    sleep: 630,
    fitness: 5,                 // ✅ 本周健身5次（不是分钟数）
    worldcupWatch: 180,
    worldcupAnalysis: 120
  },
  fitnessCompletionRate: 0.71,  // ✅ 5/7天
  // ...
}
```

---

### 7.3 风险清单

| 风险 | 概率 | 影响 | 缓解措施 |
|------|------|------|---------|
| 修改后测试用例失败 | 高 | 低 | 更新测试用例 |
| 忘记修改某个查询函数 | 中 | 中 | 代码审查 + 充分测试 |
| 历史数据格式异常 | 低 | 低 | 无需迁移，保持兼容 |
| 组件显示逻辑出错 | 低 | 中 | 充分测试 UI 组件 |

---

## 8. 结论

### 核心问题

健身数据在系统中存在**双重单位问题**：
- **次数**：用于目标判断和显示（正确）
- **时长**：用于统计总时长（错误）

这导致**今日/本周总时长**错误地包含了健身时长，影响用户体验。

### 推荐方案

**保守方案（方案 A）**：
- ✅ 改动最小（2-3个函数）
- ✅ 风险极低
- ✅ 快速实施（2-3小时）
- ✅ 满足业务需求

### 实施要点

1. **calculateDailyStats**：
   - `breakdown['fitness'] = 0`
   - `totalDuration` 排除 fitness 时长

2. **calculateWeeklyStats**：
   - `dayStats.breakdown['fitness'] = 0`
   - `totals.fitness` 改为记录次数

3. **更新测试用例**：
   - 测试逻辑与实际业务逻辑对齐

4. **验证**：
   - 单元测试 + 集成测试
   - 确保总时长计算正确

---

**报告完成时间**：2026-06-28
**分析人员**：Claude
**状态**：✅ 分析完成，等待实施
