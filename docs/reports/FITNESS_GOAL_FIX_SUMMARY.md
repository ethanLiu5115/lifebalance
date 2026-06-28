# 健身目标修复报告

## 问题描述

用户反馈：健身卡片显示 ❌ 0/7 次，但目标设置明明是每周5次。

### 根本原因

1. **硬编码问题**：在 `goalEngine.ts:128` 中，健身目标硬编码返回 `1`（次/天）
2. **周目标计算错误**：`WeekSummary.tsx:81` 使用 `getDailyTarget(today, 'fitness') * 7`，导致 `1 * 7 = 7` 次/周

## 修复内容

### 1. 修改 `src/lib/goalEngine.ts`

**位置**：`getProgressiveTargetForDate` 函数（第124-144行）

**修复前**：
```typescript
function getProgressiveTargetForDate(_date: string, category: 'job' | 'sleep' | 'fitness'): number {
  if (category !== 'job') {
    // 非求职类目标暂时返回默认值
    // 睡眠默认 300 分钟（5小时），健身默认 1 次
    return category === 'sleep' ? 300 : 1;  // ❌ 硬编码
  }
  // ...
}
```

**修复后**：
```typescript
function getProgressiveTargetForDate(_date: string, category: 'job' | 'sleep' | 'fitness'): number {
  if (category !== 'job') {
    // 非求职类目标从用户设置中读取
    const settings = UserSettingsStorage.get();

    if (category === 'sleep') {
      return settings.sleepTarget; // 睡眠目标（分钟）
    } else if (category === 'fitness') {
      // 健身目标：用户设置的是每周次数，转换为每天次数
      return Math.round(settings.fitnessTargetPerWeek / 7);
    }

    return 0;
  }
  // ...
}
```

**改进**：
- ✅ 睡眠目标从用户设置读取（而不是硬编码300分钟）
- ✅ 健身目标从用户设置读取（而不是硬编码1次）
- ✅ 健身每周5次 → 每天约0.71次 → 四舍五入为1次

### 2. 修改 `src/components/Dashboard/WeekSummary.tsx`

**修复1**：第82行，健身周目标直接从用户设置读取

**修复前**：
```typescript
target: getDailyTarget(today, 'fitness') * 7,  // ❌ 导致 1 * 7 = 7次
```

**修复后**：
```typescript
target: UserSettingsStorage.get().fitnessTargetPerWeek, // ✅ 直接读取每周目标5次
```

**修复2**：第153行，删除未使用的变量

**修复前**：
```typescript
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
const fitnessWeeklyTarget = getDailyTarget(today, 'fitness');  // ❌ 未使用
```

**修复后**：
```typescript
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
// ✅ 删除了未使用的变量
```

**修复3**：第152行，添加睡眠达标天数变量

**修复前**：
```typescript
// ❌ sleepGoalMetDays 未定义
<p className="text-xl font-bold text-gray-900">{sleepGoalMetDays} / 7 天</p>
```

**修复后**：
```typescript
const sleepGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.sleep).length;
// ✅ 变量已定义
```

## 修复后的显示效果

### 本周数据（WeekSummary）

**健身卡片**：
- 实际：`0次`
- 目标：`5次`
- 进度：`0%`
- 状态：`❌ 未完成`

**达标情况**：
- 健身达标：`0 / 7 天`

### 今日数据（TodaySummary）

**健身卡片**：
- 实际：`0次`
- 目标：`1次`（Math.round(5/7) = 1）
- 状态：`❌ 0/1次，未完成`

## 技术细节

### 健身目标的计算逻辑

```
用户设置：5次/周
  ↓
每日目标：Math.round(5 / 7) = 1次/天
  ↓
每周目标：5次（直接从用户设置读取）
```

### 为什么用 Math.round？

- 5次/周 ÷ 7天 = 0.71次/天
- 四舍五入 → 1次/天
- 这样每天至少需要完成1次健身，才能达到每周5次的目标

## 验证

### 构建测试
```bash
npm run build
# ✅ 构建成功，0 errors
```

### 逻辑验证
```javascript
用户设置：5次/周
每日目标：Math.round(5/7) = 1次
每周目标：5次（直接读取）

显示效果：
- 今日：0/1次 ❌
- 本周：0/5次 ❌
- 达标：0/7天
```

## 相关文件

- `src/lib/goalEngine.ts` - 目标计算引擎
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据汇总
- `src/components/Dashboard/TodaySummary.tsx` - 今日数据汇总
- `src/components/GoalConfig/GoalConfig.tsx` - 目标配置组件
- `src/types/index.ts` - 类型定义（UserSettings）
- `src/lib/storage.ts` - 数据存储（UserSettingsStorage）

## 下一步优化建议

1. **健身目标的可视化优化**：考虑显示"本周已健身X次，目标5次"，而不是进度条百分比
2. **智能降级**：如果本周已健身3次，剩余4天需要健身2次，可以提示"平均每天0.5次即可达标"
3. **补录功能**：允许补录历史健身记录，并计入周统计

---

**修复时间**：2026-06-28
**修复人员**：Claude Code
**状态**：✅ 已完成
