/**
 * LifeBalance - 数据查询函数
 *
 * 包含：
 * - 时间记录查询（今日/本周/日期范围）
 * - 数据聚合统计（每日/每周）
 * - 健身模式降级判断
 */

import type {
  TimeEntry,
  TimeCategory,
  DailyStats,
  WeeklyStats,
  DailyGoal,
  FitnessMode,
} from '../types';
import { TimeEntryStorage, DailyGoalStorage, UserSettingsStorage } from './storage';
import { format, parseISO, endOfDay } from 'date-fns';

// ========== 时间记录查询 ==========

/**
 * 获取今日时间记录
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 今日时间记录数组
 */
export function getTodayEntries(date?: string): TimeEntry[] {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const entries = TimeEntryStorage.getAll();

  return entries.filter((entry) => {
    // 所有记录按录入时间直接归属到对应日期
    const entryDate = format(new Date(entry.startTime), 'yyyy-MM-dd');
    return entryDate === targetDate;
  });
}

/**
 * 获取本周时间记录
 *
 * @param referenceDate - 参考日期（默认为今天）
 * @param weekStartsOnMonday - 是否以周一为起始日（默认 true）
 * @returns 本周时间记录数组
 */
export function getWeekEntries(
  referenceDate?: Date,
  _weekStartsOnMonday: boolean = true
): TimeEntry[] {
  const refDate = referenceDate ? new Date(referenceDate) : new Date();
  const entries = TimeEntryStorage.getAll();

  // 计算本周的起始和结束日期（以周一为起点）
  const start = new Date(refDate);
  // 修复：当 getDay() === 0（周日）时，应回退 6 天到本周一，而非 +1 跳到下周一
  start.setDate(start.getDate() - (start.getDay() === 0 ? 6 : start.getDay() - 1));
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const startStr = format(start, 'yyyy-MM-dd');
  const endStr = format(end, 'yyyy-MM-dd');

  return entries.filter((entry) => {
    // 所有记录按录入时间直接归属到对应日期
    const entryDate = format(new Date(entry.startTime), 'yyyy-MM-dd');
    return entryDate >= startStr && entryDate <= endStr;
  });
}

/**
 * 获取指定日期范围的时间记录
 *
 * @param startDate - 开始日期（YYYY-MM-DD）
 * @param endDate - 结束日期（YYYY-MM-DD）
 * @returns 时间记录数组
 */
export function getEntriesByDateRange(startDate: string, endDate: string): TimeEntry[] {
  const entries = TimeEntryStorage.getAll();
  const start = parseISO(startDate);
  const end = endOfDay(parseISO(endDate));

  return entries.filter((entry) => {
    const entryStart = parseISO(entry.startTime);
    return entryStart >= start && entryStart <= end;
  });
}

/**
 * 根据类别筛选时间记录
 *
 * @param category - 时间类别
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 筛选后的记录
 */
export function getEntriesByCategory(category: TimeCategory, date?: string): TimeEntry[] {
  const entries = getTodayEntries(date);
  return entries.filter((entry) => entry.category === category);
}

// ========== 数据聚合统计 ==========

/**
 * 计算每日统计数据
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 每日统计数据
 */
export function calculateDailyStats(date?: string): DailyStats {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const entries = getTodayEntries(targetDate);
  const goal = DailyGoalStorage.getByDate(targetDate);

  // 按类别统计时长
  const breakdown: DailyStats['breakdown'] = {
    job: 0,
    sleep: 0,
    fitness: 0,
    worldcup_watch: 0,
    worldcup_analysis: 0,
  };

  let fitnessCount = 0;

  entries.forEach((entry) => {
    if (entry.category !== 'fitness') {
      breakdown[entry.category] += entry.duration;
    }
    if (entry.category === 'fitness') {
      fitnessCount++;
    }
  });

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
    else if (entry.category === 'fitness') counts.fitness++;
    else if (entry.category === 'worldcup_watch') counts.worldcup_watch++;
    else if (entry.category === 'worldcup_analysis') counts.worldcup_analysis++;
  });

  return {
    date: targetDate,
    totalEntries: entries.length,
    totalDuration: Object.entries(breakdown).filter(([key]) => key !== 'fitness').reduce((sum, [, val]) => sum + val, 0),
    breakdown,
    fitnessCount,
    counts,
    goalsMet: goal?.isGoalMet || {
      job: false,
      sleep: false,
      fitness: false,
    },
  };
}

/**
 * 计算每周统计数据
 *
 * @param referenceDate - 参考日期（默认今天）
 * @param weekStartsOnMonday - 是否以周一为起始日
 * @returns 每周统计数据
 */
export function calculateWeeklyStats(
  referenceDate?: Date,
  _weekStartsOnMonday: boolean = true
): WeeklyStats {
  const refDate = referenceDate ? new Date(referenceDate) : new Date();
  const entries = getWeekEntries(refDate, _weekStartsOnMonday);

  // 计算本周的起始和结束日期（以周一为起点，与 getWeekEntries 保持一致）
  const start = new Date(refDate);
  // 修复：与 getWeekEntries() 保持一致的周起始日计算
  start.setDate(start.getDate() - (start.getDay() === 0 ? 6 : start.getDay() - 1));
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  const startStr = format(start, 'yyyy-MM-dd');
  const endStr = format(end, 'yyyy-MM-dd');

  // 按日期分组统计
  const dailyStats: DailyStats[] = [];
  let totals = {
    job: 0,
    sleep: 0,
    fitness: 0,
    worldcupWatch: 0,
    worldcupAnalysis: 0,
  };

  let jobGoalMetDays = 0;
  let sleepGoalMetDays = 0;

  const current = new Date(start);
  while (current <= end) {
    const dateStr = format(current, 'yyyy-MM-dd');
    const dayEntries = entries.filter((e) => {
      // 所有记录按录入时间直接归属到对应日期
      const entryDate = format(new Date(e.startTime), 'yyyy-MM-dd');
      return entryDate === dateStr;
    });
    const dayGoal = DailyGoalStorage.getByDate(dateStr);

    let dayFitnessCount = 0;

    dayEntries.forEach((e) => {
      if (e.category === 'fitness') {
        dayFitnessCount++;
      }
    });

    const dayStats: DailyStats = {
      date: dateStr,
      totalEntries: dayEntries.length,
      totalDuration: dayEntries.reduce((sum, e) => (e.category !== 'fitness' ? sum + e.duration : sum), 0),
      breakdown: {
        job: 0,
        sleep: 0,
        fitness: 0,
        worldcup_watch: 0,
        worldcup_analysis: 0,
      },
      fitnessCount: dayFitnessCount,
      counts: {
        job: dayEntries.filter((e) => e.category === 'job').length,
        sleep: dayEntries.filter((e) => e.category === 'sleep').length,
        fitness: dayFitnessCount,
        worldcup_watch: dayEntries.filter((e) => e.category === 'worldcup_watch').length,
        worldcup_analysis: dayEntries.filter((e) => e.category === 'worldcup_analysis').length,
      },
      goalsMet: { job: false, sleep: false, fitness: false },
    };

    dayEntries.forEach((e) => {
      // 排除 fitness 时长，不累加到 breakdown 和 totals
      if (e.category !== 'fitness') {
        dayStats.breakdown[e.category] += e.duration;
        totals.job += e.category === 'job' ? e.duration : 0;
        totals.sleep += e.category === 'sleep' ? e.duration : 0;
        totals.worldcupWatch += e.category === 'worldcup_watch' ? e.duration : 0;
        totals.worldcupAnalysis += e.category === 'worldcup_analysis' ? e.duration : 0;
      }
    });

    dayStats.breakdown.fitness = 0;

    if (dayGoal) {
      dayStats.goalsMet = dayGoal.isGoalMet;
      if (dayGoal.isGoalMet.job) jobGoalMetDays++;
      if (dayGoal.isGoalMet.sleep) sleepGoalMetDays++;
    }

    dailyStats.push(dayStats);
    current.setDate(current.getDate() + 1);
  }

  // 计算健身完成率
  const fitnessDaysWithGoal = dailyStats.filter((d) => {
    const goal = DailyGoalStorage.getByDate(d.date);
    return goal && goal.fitnessTarget > 0;
  });
  const fitnessCompletedDays = fitnessDaysWithGoal.filter((d) => d.goalsMet.fitness).length;
  const fitnessCompletionRate =
    fitnessDaysWithGoal.length > 0 ? fitnessCompletedDays / fitnessDaysWithGoal.length : 0;

  // totals.fitness 改为统计次数而非时长
  const totalsFitnessCount = dailyStats.reduce((sum, day) => sum + day.fitnessCount, 0);

  // 统计每周次数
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
    totals: {
      ...totals,
      fitness: totalsFitnessCount,
    },
    counts: weeklyCounts,
    fitnessCompletionRate,
    jobGoalMetDays,
    sleepGoalMetDays,
  };
}
export function calculateCategoryTrend(
  category: TimeCategory,
  days: number = 7
): Array<{ date: string; duration: number }> {
  const result: Array<{ date: string; duration: number }> = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = format(date, 'yyyy-MM-dd');

    const dayEntries = getEntriesByCategory(category, dateStr);
    const duration = dayEntries.reduce((sum, e) => sum + e.duration, 0);

    result.push({ date: dateStr, duration });
  }

  return result;
}

// ========== 健身模式降级判断 ==========

/**
 * 根据昨日睡眠判断今日健身模式
 *
 * @param yesterdaySleep - 昨日睡眠时长（分钟）
 * @returns 推荐的健身模式
 */
export function getFitnessModeBySleep(yesterdaySleep: number): FitnessMode {
  const SLEEP_DEGRADATION_THRESHOLD = 270; // 4.5小时（270分钟）
  return yesterdaySleep < SLEEP_DEGRADATION_THRESHOLD ? 'cardio' : 'strength';
}

/**
 * 检查今日是否需要降级
 *
 * @param todayGoal - 今日目标
 * @returns 是否降级
 */
export function shouldDegradeFitness(todayGoal: DailyGoal): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd');

  const yesterdayGoal = DailyGoalStorage.getByDate(yesterdayStr);
  if (!yesterdayGoal) return false;

  const sleepDegraded = yesterdayGoal.actualSleep < 270; // 4.5小时
  const notYetMarked = !todayGoal.isDegraded;

  return sleepDegraded && notYetMarked;
}

// ========== 比赛分析时间上限 ==========

/**
 * 获取用户设置中的分析时间上限
 *
 * @returns 每日分析时间上限（分钟），默认 60 分钟
 */
function getAnalysisDailyLimit(): number {
  const settings = UserSettingsStorage.get();
  return settings.worldcupAnalysisDailyLimit || 60;
}

/**
 * 获取今日世界杯分析时间的剩余额度
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 今日分析额度还剩多少分钟
 *
 * @example
 * const remaining = getAnalysisLimitRemaining()
 * // 如果已用 30 分钟，上限 60 分钟 → 返回 30
 */
export function getAnalysisLimitRemaining(date?: string): number {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const dailyGoal = DailyGoalStorage.getByDate(targetDate);

  // 获取每日上限（优先使用每日目标配置，否则使用用户设置）
  const limit = dailyGoal?.worldcupAnalysisLimit || getAnalysisDailyLimit();

  // 获取今日实际分析时长
  const stats = calculateDailyStats(targetDate);
  const used = stats.breakdown.worldcup_analysis;

  return Math.max(0, limit - used);
}

/**
 * 检查今日分析时间是否超过上限
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 是否超过今日上限
 *
 * @example
 * if (isAnalysisLimitExceeded()) {
 *   console.log('今日分析额度已用完')
 * }
 */
export function isAnalysisLimitExceeded(date?: string): boolean {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const dailyGoal = DailyGoalStorage.getByDate(targetDate);

  // 获取每日上限
  const limit = dailyGoal?.worldcupAnalysisLimit || getAnalysisDailyLimit();

  // 获取今日实际分析时长
  const stats = calculateDailyStats(targetDate);
  const used = stats.breakdown.worldcup_analysis;

  return used >= limit;
}

/**
 * 获取分析时间使用状态
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 使用状态信息
 */
export function getAnalysisUsageStatus(date?: string): {
  used: number;
  limit: number;
  remaining: number;
  percentage: number;
  level: 'sufficient' | 'moderate' | 'low' | 'exceeded';
} {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const dailyGoal = DailyGoalStorage.getByDate(targetDate);

  // 获取每日上限
  const limit = dailyGoal?.worldcupAnalysisLimit || getAnalysisDailyLimit();

  // 获取今日实际分析时长
  const stats = calculateDailyStats(targetDate);
  const used = stats.breakdown.worldcup_analysis;
  const remaining = Math.max(0, limit - used);
  const percentage = Math.min((used / limit) * 100, 100);

  // 判断使用状态
  let level: 'sufficient' | 'moderate' | 'low' | 'exceeded';
  if (used >= limit) {
    level = 'exceeded';
  } else if (remaining > 30) {
    level = 'sufficient';
  } else if (remaining >= 10) {
    level = 'moderate';
  } else {
    level = 'low';
  }

  return {
    used,
    limit,
    remaining,
    percentage,
    level,
  };
}

// ========== 目标计算 ==========

/**
 * 计算某日期的目标是否达成
 *
 * @param date - 日期（YYYY-MM-DD）
 * @returns 是否达成目标
 */
export function checkGoalMet(date: string): boolean {
  const entries = getTodayEntries(date);
  const goal = DailyGoalStorage.getByDate(date);

  if (!goal) {
    // 如果没有目标配置，默认未达成
    return false;
  }

  // 统计实际时长
  const breakdown: Record<string, number> = {
    job: 0,
    sleep: 0,
    fitness: 0,
    worldcup_watch: 0,
    worldcup_analysis: 0,
  };

  entries.forEach((entry) => {
    breakdown[entry.category] += entry.duration;
  });

  const fitnessCount = entries.filter((e) => e.category === 'fitness').length;

  // 判断各项目标是否达成
  const jobMet = breakdown.job >= goal.jobTarget;
  const sleepMet = breakdown.sleep >= goal.sleepTarget;
  const fitnessMet = fitnessCount >= goal.fitnessTarget;

  return jobMet && sleepMet && fitnessMet;
}

/**
 * 更新每日目标实际完成值
 *
 * @param date - 日期（YYYY-MM-DD）
 */
export function updateDailyGoal(date?: string): void {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const stats = calculateDailyStats(targetDate);

  // 获取或创建目标
  let goal = DailyGoalStorage.getByDate(targetDate);

  if (!goal) {
    // 创建默认目标
    goal = {
      date: targetDate,
      jobTarget: 120, // 默认 2小时
      sleepTarget: 300, // 默认 5小时
      fitnessTarget: 1, // 默认 1次
      worldcupAnalysisLimit: 60, // 默认 60分钟上限
      actualJob: 0,
      actualSleep: 0,
      actualFitness: 0,
      actualWorldcupWatch: 0,
      actualWorldcupAnalysis: 0,
      isGoalMet: { job: false, sleep: false, fitness: false },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  // 更新实际完成值
  goal.actualJob = stats.breakdown.job;
  goal.actualSleep = stats.breakdown.sleep;
  goal.actualFitness = stats.fitnessCount; // 健身按次数统计
  goal.actualWorldcupWatch = stats.breakdown.worldcup_watch;
  goal.actualWorldcupAnalysis = stats.breakdown.worldcup_analysis;

  // 判断是否达标
  goal.isGoalMet = {
    job: goal.actualJob >= goal.jobTarget,
    sleep: goal.actualSleep >= goal.sleepTarget,
    fitness: goal.actualFitness >= goal.fitnessTarget,
  };

  goal.updatedAt = new Date().toISOString();

  DailyGoalStorage.save(goal);
}
