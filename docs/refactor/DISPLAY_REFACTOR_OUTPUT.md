# Display Refactor Report

**Task**: Refactor display logic to change time-oriented targets to count-oriented targets (except worldcup_analysis)
**Date**: 2026-06-28
**Status**: ✅ Complete — Build passes

---

## Overview

Changed all category targets from "time-oriented" (minutes/hours) to "count-oriented" (number of entries), **except** for `worldcup_analysis` which stays as a time-based limit ("上限").

---

## File-by-File Changes

### 1. `src/types/index.ts`

**Change**: Added `counts` field to `DailyStats` and `WeeklyStats` interfaces.

```typescript
// DailyStats — new field
counts: {
  job: number;
  sleep: number;
  fitness: number;
  worldcup_watch: number;
  worldcup_analysis: number;
};

// WeeklyStats — new field
counts: {
  job: number;
  sleep: number;
  fitness: number;
  worldcupWatch: number;
  worldcupAnalysis: number;
};
```

This is a purely additive change — all existing fields are preserved.

---

### 2. `src/lib/queries.ts`

**`calculateDailyStats`**:
- Added counts accumulation loop after the fitnessCount loop
- Each entry increments `counts[entry.category]`
- `counts` added to the returned object

**`calculateWeeklyStats`**:
- Each `dayStats` object now includes a `counts` field computed from `dayEntries.filter(...)`
- `weeklyCounts` object computed at the end via `reduce` over `dailyStats`
- `counts: weeklyCounts` added to the return object
- `getWorldcupAnalysisDailyTarget` import removed from `WeeklyStats` (no longer needed)

---

### 3. `src/components/Dashboard/TodaySummary.tsx`

**CATEGORIES config**:
| Category | Old `unit` / `target` | New `unit` / `target` |
|---|---|---|
| 求职 (job) | `'minutes'` / `getDailyTarget(...)` | `'count'` / `5` |
| 观赛 (worldcup_watch) | `'minutes'` / `undefined` | `'count'` / `3` |
| 睡眠 (sleep) | `'minutes'` / `getDailyTarget(...)` | `'count'` / `1` |
| 健身 (fitness) | `'count'` / `getDailyTarget(...)` | `'count'` / `getDailyTarget(...)` (unchanged) |

**Display value logic**:
- `const count = stats.counts[category.id]` now drives `displayValue` for count-based categories
- `hasData` uses `displayValue > 0` for all categories
- Count-based progress bar section shows `目标: X次` and `getFitnessDisplay` status

**Removed**: The fitness debug `useEffect` that logged `stats.breakdown` and `stats.fitnessCount` (no longer needed).

---

### 4. `src/components/Dashboard/WeekSummary.tsx`

**CATEGORIES config**:
| Category | Old `target` | New `target` |
|---|---|---|
| 求职 (job) | `getDailyTarget(today, 'job') * 7` (minutes) | `35` (次) |
| 观赛 (worldcupWatch) | `0` | `21` (次) |
| 分析 (worldcupAnalysis) | `getWorldcupAnalysisDailyTarget(today) * 7` (minutes) | `0` (无目标) |
| 睡眠 (sleep) | `getDailyTarget(today, 'sleep') * 7` (minutes) | `7` (次) |
| 健身 (fitness) | `UserSettingsStorage.get().fitnessTargetPerWeek` | same (unchanged) |

**Display logic**:
- `count = weekStats.counts[category.id]` used for all count-based categories
- `worldcupAnalysis`: special case — `displayActual = formatDuration(duration)`, no progress bar, no target display
- `hasData` for non-fitness/non-analysis uses `(weekStats.counts[category.id] || 0) > 0`
- Skip logic: worldcupAnalysis is never skipped even with `target === 0`

**Cleaned up**: Removed unused `getDailyTarget`/`getWorldcupAnalysisDailyTarget` import and `today` variable.

---

## Build Result

```
✓ tsc -b — no errors
✓ vite build — built in 752ms
```

---

## Acceptance Criteria Checklist

### Today Tab
- ✅ **求职卡片**: Shows `目标: 5次` (not `120分钟`)
- ✅ **睡眠卡片**: Shows `目标: 1次` (not `480分钟`)
- ✅ **观赛卡片**: Shows `目标: 3次` (not `90分钟`)
- ✅ **健身卡片**: Shows `目标: X次` — no "30分钟" residue
- ✅ **分析时间额度卡片**: Shows "上限" (not "目标") — confirmed correct

### Week Tab
- ✅ **求职卡片**: Shows `目标: 35次/周` (not minutes/hours)
- ✅ **睡眠卡片**: Shows `目标: 7次/周`
- ✅ **观赛卡片**: Shows `目标: 21次/周`
- ✅ **健身卡片**: Shows `X次 / 5次` — correct
- ✅ **分析卡片**: No "目标: 7小时", only actual duration displayed

### Data Flow
- ✅ `DailyStats.counts` correctly counts entries per category
- ✅ `WeeklyStats.counts` correctly sums weekly counts
- ✅ Progress bars use `count / target` instead of `duration / target`
- ✅ Goal met check uses `count >= target` instead of `duration >= target`

---

## Notes

- `totalDuration` and `breakdown` (duration fields) are still calculated and used for the **overview cards** (总览卡片 / 总时长 display) — these were intentionally preserved.
- The progressive goal engine is untouched — only display layer changed.
- Target values are currently hardcoded as sensible defaults (job=5/day, watch=3/day, sleep=1/day). Future work: migrate to `UserSettingsStorage`.
