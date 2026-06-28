# Agent FITNESS-DB-ANALYSIS 任务：数据库结构分析与重构方案

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🟡 P1
**预计时间**：2 小时

---

## 📋 任务目标

分析健身记录的数据结构，评估是否需要调整数据库表结构。

**重要**：这个任务**只做分析和方案设计**，不直接修改数据库。

---

## 🔍 分析范围

### 1. 当前数据结构分析

#### 1.1 TimeEntry 实体（src/types/index.ts）

**检查健身相关的字段**：
```typescript
export interface TimeEntry {
  id: string;
  category: TimeCategory;  // 'fitness'
  startTime: string;
  endTime: string;
  duration: number;  // ⚠️ 健身是否应该记录这个？
  note?: string;
  fitnessMode?: FitnessMode;  // 'strength' | 'cardio'
  createdAt: string;
  updatedAt: string;
}
```

**问题**：
- 健身记录是否有 `duration` 字段？
- 如果有，这个字段是否必要？
- 用户只关心"次数"，不关心"时长"

#### 1.2 DailyStats 实体

**检查第364行**：
```typescript
export interface DailyStats {
  date: string;
  totalEntries: number;
  totalDuration: number;
  breakdown: {
    [category in TimeCategory]: number;  // ⚠️ 这里记录的是时长还是次数？
  };
  fitnessCount: number;  // ✅ 健身次数（仅 fitness 有效）
  goalsMet: {
    job: boolean;
    sleep: boolean;
    fitness: boolean;
  };
}
```

**问题**：
- `breakdown['fitness']` 应该记录什么？
  - 时长（分钟）？
  - 次数（次）？
  - 还是应该为 0（因为 fitnessCount 单独记录了）？

#### 1.3 UserSettings 实体

**检查第300-301行**：
```typescript
export interface UserSettings {
  fitnessTargetPerWeek: number;  // ✅ 每周次数（次/周）
  // ...
}
```

**检查点**：
- ✅ 目标单位是"次/周"
- ✅ 符合需求

---

### 2. 数据查询逻辑分析

#### 2.1 calculateDailyStats（src/lib/queries.ts）

**检查健身相关的计算**：
```typescript
// 搜索 queries.ts 中关于 fitness 的计算
- breakdown['fitness'] 如何计算？
- fitnessCount 如何计算？
- 是否将健身时长计入总时长？
```

#### 2.2 calculateWeeklyStats（src/lib/queries.ts）

**检查健身相关的计算**：
```typescript
// 搜索 queries.ts 中关于 fitness 的周统计
- dailyStats[i].fitnessCount 如何计算？
- dailyStats[i].breakdown['fitness'] 如何计算？
```

---

### 3. 问题识别

#### 3.1 可能的数据不一致问题

**问题1**：`breakdown['fitness']` 记录什么？
- 如果记录时长（分钟），但用户只关心次数
- 会导致：
  - 今日总时长计算错误（健身时长被计入）
  - 健身卡片显示时长而不是次数

**问题2**：健身录入时 duration 计算
- TimeEntry 的 `duration` 字段 = endTime - startTime
- 如果用户补录健身，会被计算时长
- 但需求是只记录次数

**问题3**：目标计算 vs 实际计算不一致
- 目标：`Math.round(5/7) = 1` 次/天
- 实际：如果 `breakdown['fitness']` 记录时长，比较时会出错

---

### 4. 重构方案设计

#### 方案 A：保守方案（推荐）

**改动最小化**：

1. **保持 TimeEntry.duration 不变**（用于计算，但不显示）
2. **修改 calculateDailyStats 的返回值**：
   - `breakdown['fitness'] = 0`（不记录时长）
   - `fitnessCount` 正常计算次数
3. **修改今日总时长计算**：
   - 排除健身时长
4. **显示逻辑保持不变**：
   - 今日卡片：`fitnessCount` 次
   - 本周卡片：`fitnessCount` 次

**优势**：
- ✅ 改动最小
- ✅ 风险低
- ✅ 不破坏现有数据

**风险**：
- ⚠️ 历史数据中的健身时长仍然存在，但不再计入统计

---

#### 方案 B：激进方案（不推荐）

**完全移除健身的时长相关字段**：

1. **修改 TimeEntry 接口**：
   - `duration?: number` 改为仅用于计算，不显示
2. **修改所有查询函数**：
   - `calculateDailyStats`：排除健身时长
   - `calculateWeeklyStats`：排除健身时长
3. **数据迁移**：
   - 现有数据的 `breakdown['fitness']` 需要清零或忽略

**优势**：
- ✅ 彻底解决数据不一致问题

**风险**：
- ❌ 改动范围大
- ❌ 需要数据迁移
- ❌ 可能影响其他功能

---

### 5. 推荐方案

**推荐方案 A：保守方案**

**理由**：
1. ✅ 改动最小，风险低
2. ✅ 快速实施（1-2小时）
3. ✅ 不影响现有数据
4. ✅ 符合需求（只记录次数，不记录时间）

**具体步骤**：

#### Step 1：修改 calculateDailyStats

**位置**：`src/lib/queries.ts`

**修改**：
```typescript
// 在计算 dailyStats 时，对于 fitness 分类：
// breakdown['fitness'] = 0（不记录时长）
// fitnessCount 正常计算
```

#### Step 2：修改 calculateWeeklyStats

**位置**：`src/lib/queries.ts`

**修改**：
```typescript
// 在计算 weeklyStats 时，对于 fitness 分类：
// breakdown['fitness'] = 0
// fitnessCount 正常计算
```

#### Step 3：修改总时长计算

**位置**：`src/components/Dashboard/TodaySummary.tsx` 和 `WeekSummary.tsx`

**修改**：
```typescript
// 计算总时长时排除健身
const totalDuration = Object.values(stats.breakdown)
  .filter((_, index) => index !== 'fitness')  // 排除健身
  .reduce((sum, val) => sum + val, 0);
```

---

## 📊 输出要求

### 必须包含

1. **当前数据结构分析**
   - TimeEntry 中健身相关的字段
   - DailyStats 中健身相关的字段
   - 查询函数如何处理健身数据

2. **问题识别**
   - 列出发现的所有问题
   - 每个问题的严重程度和影响

3. **重构方案对比**
   - 方案 A vs 方案 B
   - 各自的优缺点
   - 风险评估

4. **推荐方案**
   - TL 应该选择哪个方案
   - 理由是什么
   - 实施步骤

5. **下一步行动建议**
   - 是否立即重构
   - 如何测试
   - 如何迁移数据（如果需要）

---

## ⚠️ 注意事项

1. **只做分析，不做修改**：
   - 这个任务不修改任何代码
   - 只输出分析报告和方案设计

2. **代码示例**：
   - 提供修改示例，但不实际应用

3. **风险评估**：
   - 诚实地评估每个方案的风险
   - 不要为了简单而低估风险

---

**完成后输出文件**：`FITNESS_DB_ANALYSIS_REPORT.md`
