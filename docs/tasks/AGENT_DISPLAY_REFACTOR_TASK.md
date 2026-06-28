# SubAgent 任务：重构显示逻辑 - 将时间目标改为次数目标

## 任务背景
用户反馈：
1. 比赛分析是**上限（limit）**，不是目标（target），应显示"上限 X分钟"
2. 其他分类（求职、睡眠、观赛）的目标应该改为**次数**（X次），而不是分钟/小时
3. 健身卡片仍有"30分钟"残留显示

## 任务目标
将所有分类的显示从"时间导向"改为"次数导向"，比赛分析除外（保持时间上限）

## 修改文件清单

### 1. `src/lib/types/index.ts`
**目标**：在 `DailyStats` 类型中添加 `counts` 字段

**修改内容**：
```typescript
export interface DailyStats {
  // ... 现有字段 ...
  
  // 添加：按分类统计的条目数（次数）
  counts: {
    job: number;        // 求职次数
    sleep: number;      // 睡眠次数
    fitness: number;    // 健身次数（已存在 fitnessCount）
    worldcup_watch: number;  // 观赛次数
    worldcup_analysis: number;  // 分析次数
  };
}
```

### 2. `src/lib/queries.ts`
**目标**：修改 `calculateDailyStats` 和 `calculateWeeklyStats` 计算 counts

#### 修改 `calculateDailyStats`（第107-147行）
**在现有代码基础上添加 counts 统计**：

```typescript
// 按类别统计条目数（次数）
const counts: DailyStats['counts'] = {
  job: 0,
  sleep: 0,
  fitness: 0,
  worldcup_watch: 0,
  worldcup_analysis: 0,
};

entries.forEach((entry) => {
  if (entry.category === 'job') counts.job++;
  else if (entry.category === 'sleep') counts.sleep++;
  else if (entry.category === 'fitness') counts.fitness++; // 已有 fitnessCount
  else if (entry.category === 'worldcup_watch') counts.worldcup_watch++;
  else if (entry.category === 'worldcup_analysis') counts.worldcup_analysis++;
});

// 返回时添加 counts 字段
return {
  date: targetDate,
  totalEntries: entries.length,
  totalDuration: Object.entries(breakdown)
    .filter(([key]) => key !== 'fitness')
    .reduce((sum, [, val]) => sum + val, 0),
  breakdown,
  fitnessCount,
  counts,  // ✅ 新增
  goalsMet: goal?.isGoalMet || {
    job: false,
    sleep: false,
    fitness: false,
  },
};
```

#### 修改 `calculateWeeklyStats`（第...行）
**在 totals 中添加 counts 字段**：

```typescript
// 在返回对象中添加 counts
const weeklyCounts = {
  job: dailyStats.reduce((sum, day) => sum + day.counts.job, 0),
  sleep: dailyStats.reduce((sum, day) => sum + day.counts.sleep, 0),
  fitness: dailyStats.reduce((sum, day) => sum + day.counts.fitness, 0),
  worldcupWatch: dailyStats.reduce((sum, day) => sum + day.counts.worldcup_watch, 0),
  worldcupAnalysis: dailyStats.reduce((sum, day) => sum + day.counts.worldcup_analysis, 0),
};

return {
  startDate: startStr,
  endDate: endStr,
  dailyStats,
  totals,  // 保留现有 totals（时长）
  counts: weeklyCounts,  // ✅ 新增：次数统计
  fitnessCompletionRate,
  jobGoalMetDays,
  sleepGoalMetDays,
};
```

### 3. `src/components/Dashboard/TodaySummary.tsx`
**目标**：
1. 比赛分析显示"上限"而不是"目标"
2. 求职/睡眠/观赛的目标显示改为"X次"
3. 彻底删除健身的"30分钟"残留

#### 修改 CATEGORIES 配置（第37-70行）
```typescript
const CATEGORIES: CategoryConfig[] = [
  {
    id: 'job',
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
    target: 5,  // ✅ 改为：每天完成5次
    unit: 'count',  // ✅ 改为：次数
  },
  {
    id: 'worldcup_watch',
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
    target: 3,  // ✅ 改为：每天观赛3次
    unit: 'count',  // ✅ 改为：次数
  },
  {
    id: 'sleep',
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
    target: 1,  // ✅ 改为：每天睡眠1次
    unit: 'count',  // ✅ 改为：次数
  },
  {
    id: 'fitness',
    label: '健身',
    icon: '🏋️',
    target: getDailyTarget(today, 'fitness'),
    unit: 'count',
  },
  // ✅ 比赛分析不在 CATEGORIES 中显示，只显示在单独的"分析时间额度"卡片中
];
```

#### 修改显示逻辑（第289-336行）
**关键修改点**：
1. 删除所有 "目标: X分钟/小时" 显示
2. 统一改为 "目标: X次" 显示
3. 比赛分析单独处理（已在第175-249行处理，确认显示"上限"）

**特别注意**：
- 第322行：`<span>目标: {targetValue}次` - 确认已改为"次"
- 第331行：`<span>目标: {formatDuration(targetValue)}` - 这行需要改为"目标: X次"

### 4. `src/components/Dashboard/WeekSummary.tsx`
**目标**：
1. 比赛分析卡片不显示"目标: 7小时"
2. 其他分类目标改为"X次/周"

#### 修改 CATEGORIES 配置（第48-84行）
```typescript
const CATEGORIES: CategoryConfig[] = [
  {
    id: 'job',
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
    target: 35,  // ✅ 改为：每周完成35次（每天5次 * 7天）
  },
  {
    id: 'worldcupWatch',
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
    target: 21,  // ✅ 改为：每周观赛21次（每天3次 * 7天）
  },
  {
    id: 'worldcupAnalysis',
    label: '分析',
    icon: '📊',
    color: 'bg-emerald-500',
    target: 0,  // ✅ 保持为0：无目标，只有上限
  },
  {
    id: 'sleep',
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
    target: 7,  // ✅ 改为：每周睡眠7次（每天1次 * 7天）
  },
  {
    id: 'fitness',
    label: '健身',
    icon: '🏋️',
    color: 'bg-orange-500',
    target: UserSettingsStorage.get().fitnessTargetPerWeek, // 每周目标次数
  },
];
```

#### 修改显示逻辑（第245-251行）
**将 duration 改为 count**：
```typescript
} else {
  // 其他分类：按次数计算
  const count = weekStats.counts[category.id];  // ✅ 使用次数
  progress = category.target > 0 ? Math.min((count / category.target) * 100, 100) : 0;
  isGoalMet = category.target > 0 && count >= category.target;
  displayActual = `${count}次`;  // ✅ 显示"X次"
  displayTarget = `${category.target}次`;  // ✅ 显示"X次"
}
```

#### 修改比赛分析卡片显示（第289行附近）
**世界波分析卡片不显示进度条和目标**：
```typescript
// 在世界波分析卡片的处理逻辑中
if (category.id === 'worldcupAnalysis') {
  // 世界波分析：只显示实际时长和上限，不显示目标
  displayActual = formatDuration(duration);
  // 不显示进度条
}
```

## 验收标准

### 今日标签页
- [ ] 求职卡片：显示"目标: 5次"（不是"120分钟"）
- [ ] 睡眠卡片：显示"目标: 1次"（不是"480分钟"）
- [ ] 观赛卡片：显示"目标: 3次"（不是"90分钟"）
- [ ] 健身卡片：显示"目标: 1次"（确认没有"30分钟"残留）
- [ ] 分析时间额度卡片：显示"上限"而不是"目标"（已有，确认正确）

### 本周标签页
- [ ] 求职卡片：显示"目标: 35次/周"（不是"840分钟"或"7小时"）
- [ ] 睡眠卡片：显示"目标: 7次/周"
- [ ] 观赛卡片：显示"目标: 21次/周"
- [ ] 健身卡片：显示"X次 / 5次"（已正确，确认）
- [ ] 分析卡片：不显示"目标: 7小时"，只显示实际时长

### 数据流验证
- [ ] `DailyStats.counts` 正确统计每个分类的条目数
- [ ] `WeeklyStats.counts` 正确汇总本周次数
- [ ] 进度条计算使用 `count / target` 而不是 `duration / target`
- [ ] 达标判断使用 `count >= target` 而不是 `duration >= target`

## 注意事项

1. **保留现有功能**：
   - `totalDuration` 仍然计算总时长（用于总览卡片）
   - `breakdown` 仍然统计各分类时长（用于总览卡片）
   - 渐进式目标引擎保持不动（仅修改显示层）

2. **硬编码目标值**：
   - 本次任务仅修改前端显示逻辑
   - 目标值暂时硬编码为合理的默认值
   - 未来可以迁移到 `UserSettingsStorage` 中

3. **向后兼容**：
   - 新增 `counts` 字段，不影响现有字段
   - `totals` 仍然返回时长，新增 `counts` 字段

## 提交要求
完成后创建报告文件：`DISPLAY_REFACTOR_OUTPUT.md`
