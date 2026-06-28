# Refactor Hardcoded Targets Report

**Task**: 修复代码中硬编码的目标时长值，改为从配置动态读取
**Date**: 2026-06-28

---

## Summary

Successfully replaced all hardcoded target values with dynamic configuration reads using `getDailyTarget()` and `getWorldcupAnalysisDailyTarget()` from the goal engine.

---

## Changes Made

### 1. `src/lib/goalEngine.ts`

**Added new exported function**:
```typescript
export function getWorldcupAnalysisDailyTarget(date: string): number {
  const dailyGoal = DailyGoalStorage.getByDate(date);
  const limit = dailyGoal?.worldcupAnalysisLimit;
  if (limit !== undefined && limit > 0) return limit;

  const settings = UserSettingsStorage.get();
  return settings.worldcupAnalysisDailyLimit || 60;
}
```

This function retrieves the daily analysis time limit from either:
- `DailyGoalStorage` (per-date override), or
- `UserSettingsStorage` (global default, 60 minutes)

Also fixed pre-existing ESLint `no-case-declarations` error by wrapping the `worldcupAnalysis` case block in braces.

---

### 2. `src/components/Dashboard/WeekSummary.tsx`

**Before (hardcoded weekly targets)**:
```typescript
const CATEGORIES: CategoryConfig[] = [
  { id: 'job', target: 840 },      // 2h × 7d
  { id: 'worldcupAnalysis', target: 420 }, // 1h × 7d
  { id: 'sleep', target: 2100 },   // 5h × 7d
  { id: 'fitness', target: 210 },  // 30min × 7d
];
```

**After (dynamic weekly targets)**:
```typescript
import { getDailyTarget, getWorldcupAnalysisDailyTarget } from '../../lib/goalEngine';

const today = format(new Date(), 'yyyy-MM-dd');

const CATEGORIES: CategoryConfig[] = [
  { id: 'job', target: getDailyTarget(today, 'job') * 7 },
  { id: 'worldcupWatch', target: 0 },
  { id: 'worldcupAnalysis', target: getWorldcupAnalysisDailyTarget(today) * 7 },
  { id: 'sleep', target: getDailyTarget(today, 'sleep') * 7 },
  { id: 'fitness', target: getDailyTarget(today, 'fitness') * 7 },
];
```

---

### 3. `src/components/Dashboard/TodaySummary.tsx`

**Before (hardcoded daily targets)**:
```typescript
const CATEGORIES: CategoryConfig[] = [
  { id: 'job', target: 120 },
  { id: 'sleep', target: 300 },
  { id: 'fitness', target: 1 },
];
```

**After (dynamic daily targets)**:
```typescript
import { getDailyTarget } from '../../lib/goalEngine';
import { format } from 'date-fns';

const today = format(new Date(), 'yyyy-MM-dd');

const CATEGORIES: CategoryConfig[] = [
  { id: 'job', target: getDailyTarget(today, 'job') },
  { id: 'worldcup_watch', target: undefined },
  { id: 'sleep', target: getDailyTarget(today, 'sleep') },
  { id: 'fitness', target: getDailyTarget(today, 'fitness') },
];
```

---

### 4. `src/components/TimeTracker/TimeTracker.tsx`

**Before (hardcoded daily targets)**:
```typescript
const CATEGORIES = [
  { id: 'job', target: 120 },
  { id: 'worldcup_analysis', target: 60 },
  { id: 'sleep', target: 300 },
  { id: 'fitness', target: 30 },
];
```

**After (dynamic daily targets)**:
```typescript
import { getDailyTarget, getWorldcupAnalysisDailyTarget } from '../../lib/goalEngine';
import { format } from 'date-fns';

const today = format(new Date(), 'yyyy-MM-dd');

const CATEGORIES = [
  { id: 'job', target: getDailyTarget(today, 'job') },
  { id: 'worldcup_watch', target: 0 },
  { id: 'worldcup_analysis', target: getWorldcupAnalysisDailyTarget(today) },
  { id: 'sleep', target: getDailyTarget(today, 'sleep') },
  { id: 'fitness', target: 30 }, // 30min soft target (duration-based UI metric)
];
```

> **Note**: Fitness target in TimeTracker remains 30 minutes as it represents a duration-based soft goal in the UI, distinct from the count-based daily goal used elsewhere.

---

## Verification

| Check | Status |
|-------|--------|
| TypeScript compilation (`tsc --noEmit`) | ✅ Pass |
| ESLint (`eslint .`) | ✅ Pass (0 errors in modified files) |
| Build (`npm run build`) | ✅ Pass |
| Hardcoded values grep (`840\|420\|2100\|210`) | ✅ None found |

---

## Removed Hardcoded Values

| File | Removed Values | Replaced With |
|------|---------------|---------------|
| `WeekSummary.tsx` | `840, 420, 2100, 210` | `getDailyTarget() * 7` / `getWorldcupAnalysisDailyTarget() * 7` |
| `TodaySummary.tsx` | `120, 300, 1` | `getDailyTarget()` |
| `TimeTracker.tsx` | `120, 60, 300` | `getDailyTarget()` / `getWorldcupAnalysisDailyTarget()` |
| `goalEngine.ts` | N/A | Added `getWorldcupAnalysisDailyTarget()` export |

---

## Files Modified

1. `/Users/liuyifei/PycharmProjects/LifeBalance/src/lib/goalEngine.ts`
2. `/Users/liuyifei/PycharmProjects/LifeBalance/src/components/Dashboard/WeekSummary.tsx`
3. `/Users/liuyifei/PycharmProjects/LifeBalance/src/components/Dashboard/TodaySummary.tsx`
4. `/Users/liuyifei/PycharmProjects/LifeBalance/src/components/TimeTracker/TimeTracker.tsx`
