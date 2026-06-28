# Agent REFACTOR-2 任务：修改 calculateWeeklyStats

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🟡 P1
**预计时间**：60 分钟

---

## 🎯 任务目标

修改 `calculateWeeklyStats` 函数，确保健身数据不影响本周总时长统计。

---

## 📋 具体工作

### 文件：`src/lib/queries.ts`

**函数**：`calculateWeeklyStats`（第156-259行）

### 修改要求

#### 修改1：dailyStats[i].breakdown['fitness'] = 0

**查找**（第210-220行附近）：
```typescript
// 遍历本周每一天
for (let i = 0; i < totalDays; i++) {
  const currentDate = new Date(startDate);
  currentDate.setDate(currentDate.getDate() + i);
  const dateStr = format(currentDate, 'yyyy-MM-dd');

  const dayEntries = getDayEntries(currentDate);
  let dayDuration = 0;
  let fitnessCount = 0;

  dayEntries.forEach((entry) => {
    dayDuration += entry.duration;  // ❌ 包含 fitness 时长
    if (entry.category === 'fitness') {
      fitnessCount++;  // ✅ 次数统计
    }
  });

  dailyStats.push({
    date: dateStr,
    totalEntries: dayEntries.length,
    totalDuration: dayDuration,  // ❌ 包含 fitness
    breakdown: {
      job: ...,
      sleep: ...,
      fitness: ...,  // ❌ 应该为 0
      ...
    },
    fitnessCount,  // ✅ 正确
    goalsMet: { ... },
  });
}
```

**修改后**：
```typescript
dayEntries.forEach((entry) => {
  if (entry.category !== 'fitness') {
    dayDuration += entry.duration;  // ✅ 排除 fitness 时长
  }
  if (entry.category === 'fitness') {
    fitnessCount++;
  }
});

dailyStats.push({
  date: dateStr,
  totalEntries: dayEntries.length,
  totalDuration: dayDuration,  // ✅ 不包含 fitness
  breakdown: {
    job: ...,
    sleep: ...,
    fitness: 0,  // ✅ 强制为 0
    ...
  },
  fitnessCount,  // ✅ 正确
  goalsMet: { ... },
});
```

#### 修改2：totals.fitness 改为记录次数

**查找**（第240-250行附近）：
```typescript
const totals = {
  job: dailyStats.reduce((sum, day) => sum + day.breakdown.job, 0),
  sleep: dailyStats.reduce((sum, day) => sum + day.breakdown.sleep, 0),
  fitness: dailyStats.reduce((sum, day) => sum + day.breakdown.fitness, 0),  // ❌ 时长
  worldcupWatch: ...,
  worldcupAnalysis: ...,
};
```

**修改后**：
```typescript
const totals = {
  job: dailyStats.reduce((sum, day) => sum + day.breakdown.job, 0),
  sleep: dailyStats.reduce((sum, day) => sum + day.breakdown.sleep, 0),
  fitness: dailyStats.reduce((sum, day) => sum + day.fitnessCount, 0),  // ✅ 次数
  worldcupWatch: ...,
  worldcupAnalysis: ...,
};
```

#### 修改3：fitnessCompletionRate 计算

**确认**：第255行
```typescript
fitnessCompletionRate: fitnessMetDays / totalDays,  // ✅ 应该已经是正确的
```

**确保**：`fitnessMetDays` 是基于 `day.goalsMet.fitness` 计算的

---

## ✅ 验收标准

### 功能验证

1. **dailyStats[i].breakdown['fitness'] = 0**
   - 每天的健身时长都是 0

2. **dailyStats[i].totalDuration 不包含健身**
   - 本周总时长排除健身

3. **totals.fitness 记录次数而非时长**
   - `totals.fitness` = 本周健身总次数

4. **fitnessCompletionRate 正常**
   - 达标天数 / 7

### 编译验证

```bash
npm run build
# ✅ 0 errors
```

---

## 📊 测试步骤

1. **修改代码**
2. **构建**：`npm run build`
3. **启动**：`npm run dev`
4. **录入多天健身记录**
5. **验证**：
   - ✅ 本周总时长不包含健身
   - ✅ totals.fitness 显示次数
   - ✅ 达标率计算正确

---

**完成后输出文件**：`REFACTOR_WEEKLY_OUTPUT.md`
