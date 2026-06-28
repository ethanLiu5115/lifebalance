/**
 * LifeBalance - 渐进式目标引擎
 *
 * 核心功能：
 * - 获取指定日期的目标值
 * - 检查目标是否达成
 * - 根据本周表现计算下周目标
 * - 调整渐进式目标配置
 */

import {
  TimeEntryStorage,
  DailyGoalStorage,
  ProgressiveGoalStorage,
  UserSettingsStorage,
} from './storage';
import { ProgressiveGoal } from '../types';
import {
  format,
  parseISO,
  startOfDay,
  endOfDay,
  differenceInDays,
  isWithinInterval,
} from 'date-fns';

// ========== 类型定义 ==========

/**
 * 日目标状态
 */
export interface DailyGoalStatus {
  date: string;
  category: 'job' | 'sleep' | 'fitness';
  target: number;
  actual: number;
  isMet: boolean;
  remaining: number;
}

/**
 * 周统计数据（用于目标调整计算）
 */
export interface WeekStats {
  startDate: string;
  endDate: string;
  dailyJobTargets: number[]; // 本周每日求职目标数组
  dailyJobActuals: number[]; // 本周每日求职实际数组
  dailyGoalMet: boolean[]; // 本周每日是否达标
  consecutiveMet: number; // 当前连续达标天数
  consecutiveMissed: number; // 当前连续未达标天数
  metDaysCount: number; // 达标天数
  totalDays: number; // 总天数
  achievementRate: number; // 达标率 0-1
}

/**
 * 目标调整结果
 */
export interface GoalAdjustment {
  adjusted: boolean;
  reason: 'increase' | 'decrease' | 'no_change';
  previousTarget: number;
  newTarget: number;
  change: number; // +30 or -30 or 0
}

// ========== 核心函数 ==========

/**
 * 获取世界杯分析每日目标上限（分钟）
 *
 * @param date - 日期（YYYY-MM-DD）
 * @returns 每日分析时间上限（分钟）
 *
 * @example
 * const limit = getWorldcupAnalysisDailyTarget('2026-06-25')
 * // → 60 (默认60分钟)
 */
export function getWorldcupAnalysisDailyTarget(date: string): number {
  const dailyGoal = DailyGoalStorage.getByDate(date);
  const limit = dailyGoal?.worldcupAnalysisLimit;
  if (limit !== undefined && limit > 0) return limit;

  const settings = UserSettingsStorage.get();
  return settings.worldcupAnalysisDailyLimit || 60;
}

/**
 * 获取指定日期和分类的日目标
 *
 * @param date - 日期（YYYY-MM-DD）
 * @param category - 分类（job/sleep/fitness）
 * @returns 目标时长（分钟）或目标次数（次）
 *
 * @example
 * const jobTarget = getDailyTarget('2026-06-25', 'job')
 * // → 120 (分钟)
 */
export function getDailyTarget(date: string, category: 'job' | 'sleep' | 'fitness'): number {
  const goal = DailyGoalStorage.getByDate(date);

  if (!goal) {
    // 如果没有记录，使用渐进式目标配置
    return getProgressiveTargetForDate(date, category);
  }

  switch (category) {
    case 'job':
      return goal.jobTarget;
    case 'sleep':
      return goal.sleepTarget;
    case 'fitness':
      return goal.fitnessTarget;
    default:
      return 0;
  }
}

/**
 * 根据渐进式配置获取指定日期的目标
 * (当 DailyGoal 不存在时使用)
 */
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
  const config = ProgressiveGoalStorage.get();
  if (!config) {
    return 120; // 默认 2 小时
  }

  return config.currentJobTarget;
}

/**
 * 检查指定日期和分类是否达标
 *
 * @param date - 日期（YYYY-MM-DD）
 * @param category - 分类（job/sleep/fitness）
 * @returns 是否达标
 *
 * @example
 * const achieved = checkGoalAchievement('2026-06-25', 'job')
 * // → true (实际 >= 目标)
 */
export function checkGoalAchievement(date: string, category: 'job' | 'sleep' | 'fitness'): boolean {
  const goal = DailyGoalStorage.getByDate(date);

  if (!goal) {
    // 如果没有记录，根据实际数据计算
    const actual = getActualDuration(date, category);
    const target = getDailyTarget(date, category);
    return actual >= target;
  }

  switch (category) {
    case 'job':
      return goal.isGoalMet.job;
    case 'sleep':
      return goal.isGoalMet.sleep;
    case 'fitness':
      return goal.isGoalMet.fitness;
    default:
      return false;
  }
}

/**
 * 获取指定日期和分类的实际时长/次数
 */
function getActualDuration(
  date: string,
  category: 'job' | 'sleep' | 'fitness' | 'worldcup_analysis'
): number {
  const entries = TimeEntryStorage.getAll();
  const dayStart = startOfDay(parseISO(date));
  const dayEnd = endOfDay(parseISO(date));

  let totalMinutes = 0;
  let fitnessCount = 0;

  entries.forEach((entry) => {
    const entryTime = parseISO(entry.startTime);
    if (isWithinInterval(entryTime, { start: dayStart, end: dayEnd })) {
      if (entry.category === category) {
        if (category === 'fitness') {
          fitnessCount++;
        } else {
          totalMinutes += entry.duration;
        }
      }
    }
  });

  return category === 'fitness' ? fitnessCount : totalMinutes;
}

/**
 * 计算下周目标（基于本周统计数据）
 *
 * @param weekStats - 本周统计数据
 * @returns 调整后的 ProgressiveGoal
 *
 * @example
 * const nextWeekGoal = calculateNextWeekTarget(weekStats)
 * // → { ...nextWeekGoal, currentJobTarget: 150 }
 */
export function calculateNextWeekTarget(weekStats: WeekStats): ProgressiveGoal {
  const config = ProgressiveGoalStorage.get() || getDefaultProgressiveGoal();

  // 检查是否满足调整条件
  // 条件1：连续3天达标 → 递增
  // 条件2：连续2天未达标 → 递减

  if (weekStats.consecutiveMet >= config.adjustmentRule.consecutiveDaysToIncrease) {
    // 连续达标 → 增加目标
    return adjustProgressiveGoal(config, weekStats);
  }

  if (weekStats.consecutiveMissed >= config.adjustmentRule.consecutiveDaysToDecrease) {
    // 连续未达标 → 降低目标
    return adjustProgressiveGoal(config, weekStats);
  }

  // 不满足调整条件，返回当前配置
  return config;
}

/**
 * 根据本周表现调整目标
 *
 * @param currentGoal - 当前目标配置
 * @param stats - 周统计数据
 * @returns 调整后的目标配置
 */
export function adjustProgressiveGoal(
  currentGoal: ProgressiveGoal,
  stats: WeekStats
): ProgressiveGoal {
  const { adjustmentRule } = currentGoal;
  let newTarget = currentGoal.currentJobTarget;

  // 检查是否满足递增条件
  if (stats.consecutiveMet >= adjustmentRule.consecutiveDaysToIncrease) {
    newTarget = Math.min(
      currentGoal.currentJobTarget + currentGoal.incrementStep,
      adjustmentRule.maxTarget
    );
  }
  // 检查是否满足递减条件
  else if (stats.consecutiveMissed >= adjustmentRule.consecutiveDaysToDecrease) {
    newTarget = Math.max(
      currentGoal.currentJobTarget - currentGoal.incrementStep,
      adjustmentRule.minTarget
    );
  }

  // 如果目标没有变化，直接返回
  if (newTarget === currentGoal.currentJobTarget) {
    return currentGoal;
  }

  // 创建更新后的配置
  const updatedConfig: ProgressiveGoal = {
    ...currentGoal,
    currentJobTarget: newTarget,
    lastAdjustmentDate: format(new Date(), 'yyyy-MM-dd'),
    updatedAt: new Date().toISOString(),
  };

  // 保存到存储
  ProgressiveGoalStorage.save(updatedConfig);

  return updatedConfig;
}

/**
 * 获取本周统计数据（用于目标调整计算）
 *
 * @param referenceDate - 参考日期（默认为今天）
 * @param weekStartsOnMonday - 是否以周一为起始日
 * @returns 周统计数据
 */
export function getWeekStatsForGoalAdjustment(
  referenceDate?: Date,
  weekStartsOnMonday: boolean = true
): WeekStats {
  const refDate = referenceDate || new Date();

  // 计算本周日期范围
  const { startDate, endDate } = getWeekDateRange(refDate, weekStartsOnMonday);

  // 获取本周每日目标
  const dailyGoals = DailyGoalStorage.getByDateRange(startDate, endDate);

  // 初始化数组
  const totalDays = 7;
  const dailyJobTargets: number[] = [];
  const dailyJobActuals: number[] = [];
  const dailyGoalMet: boolean[] = [];
  let consecutiveMet = 0;
  let consecutiveMissed = 0;
  let metDaysCount = 0;

  // 遍历本周每一天
  for (let i = 0; i < totalDays; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + i);
    const dateStr = format(currentDate, 'yyyy-MM-dd');

    const dayGoal = dailyGoals.find((g) => g.date === dateStr);
    const target = dayGoal?.jobTarget || 120; // 默认 120 分钟
    const actual = dayGoal?.actualJob || 0;
    const met = dayGoal?.isGoalMet.job || false;

    dailyJobTargets.push(target);
    dailyJobActuals.push(actual);
    dailyGoalMet.push(met);

    if (met) {
      consecutiveMet++;
      consecutiveMissed = 0;
      metDaysCount++;
    } else {
      consecutiveMissed++;
      consecutiveMet = 0;
    }
  }

  return {
    startDate,
    endDate,
    dailyJobTargets,
    dailyJobActuals,
    dailyGoalMet,
    consecutiveMet,
    consecutiveMissed,
    metDaysCount,
    totalDays,
    achievementRate: metDaysCount / totalDays,
  };
}

/**
 * 获取指定日期的详细目标状态
 *
 * @param date - 日期（YYYY-MM-DD）
 * @returns 各分类的目标状态数组
 */
export function getDailyGoalStatus(date: string): DailyGoalStatus[] {
  const categories: ('job' | 'sleep' | 'fitness')[] = ['job', 'sleep', 'fitness'];
  const statuses: DailyGoalStatus[] = [];

  categories.forEach((category) => {
    let target: number;
    let actual: number;
    let isMet: boolean;

    switch (category) {
      case 'job':
      case 'sleep':
      case 'fitness':
        target = getDailyTarget(date, category);
        actual = getActualDuration(date, category);
        isMet = checkGoalAchievement(date, category);
        break;

      default:
        return; // 不会执行到这里
    }

    statuses.push({
      date,
      category,
      target,
      actual,
      isMet,
      remaining: Math.max(0, target - actual),
    });
  });

  return statuses;
}

/**
 * 获取本周达标率统计
 *
 * @param referenceDate - 参考日期
 * @returns 本周达标率统计
 */
export function getWeeklyAchievementRate(referenceDate?: Date): {
  jobRate: number;
  sleepRate: number;
  fitnessRate: number;
  startDate: string;
  endDate: string;
} {
  const refDate = referenceDate || new Date();
  const { startDate, endDate } = getWeekDateRange(refDate, true);
  const dailyGoals = DailyGoalStorage.getByDateRange(startDate, endDate);

  let jobMet = 0;
  let sleepMet = 0;
  let fitnessMet = 0;
  let totalDays = 0;

  for (let i = 0; i < 7; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(currentDate.getDate() + i);
    const dateStr = format(currentDate, 'yyyy-MM-dd');

    const goal = dailyGoals.find((g) => g.date === dateStr);
    if (goal) {
      totalDays++;
      if (goal.isGoalMet.job) jobMet++;
      if (goal.isGoalMet.sleep) sleepMet++;
      if (goal.isGoalMet.fitness) fitnessMet++;
    }
  }

  const divisor = totalDays || 1; // 避免除以零

  return {
    jobRate: jobMet / divisor,
    sleepRate: sleepMet / divisor,
    fitnessRate: fitnessMet / divisor,
    startDate,
    endDate,
  };
}

/**
 * 预测下周目标
 *
 * @returns 预测的下周目标配置
 */
export function predictNextWeekTarget(): ProgressiveGoal {
  const config = ProgressiveGoalStorage.get() || getDefaultProgressiveGoal();
  const weekStats = getWeekStatsForGoalAdjustment();

  // 检查连续达标/未达标情况
  if (weekStats.consecutiveMet >= config.adjustmentRule.consecutiveDaysToIncrease) {
    const newTarget = Math.min(
      config.currentJobTarget + config.incrementStep,
      config.adjustmentRule.maxTarget
    );
    return {
      ...config,
      currentJobTarget: newTarget,
    };
  }

  if (weekStats.consecutiveMissed >= config.adjustmentRule.consecutiveDaysToDecrease) {
    const newTarget = Math.max(
      config.currentJobTarget - config.incrementStep,
      config.adjustmentRule.minTarget
    );
    return {
      ...config,
      currentJobTarget: newTarget,
    };
  }

  return config;
}

/**
 * 检查是否需要进行周度调整
 *
 * @returns 是否需要调整
 */
export function shouldAdjustWeekly(): boolean {
  const config = ProgressiveGoalStorage.get() || getDefaultProgressiveGoal();

  if (!config.lastAdjustmentDate) {
    return true; // 从未调整过
  }

  const lastAdjustment = parseISO(config.lastAdjustmentDate);
  const today = new Date();
  const daysSinceAdjustment = differenceInDays(today, lastAdjustment);

  // 检查是否已过一周（7天）
  return daysSinceAdjustment >= 7;
}

// ========== 辅助函数 ==========

/**
 * 获取本周日期范围
 */
function getWeekDateRange(
  referenceDate: Date,
  weekStartsOnMonday: boolean
): { startDate: string; endDate: string } {
  const date = new Date(referenceDate);
  const day = date.getDay();

  // 计算本周起始日
  const start = new Date(date);
  if (weekStartsOnMonday) {
    const diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);
    start.setDate(diff);
  } else {
    start.setDate(date.getDate() - day);
  }
  start.setHours(0, 0, 0, 0);

  // 计算本周结束日
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);

  return {
    startDate: format(start, 'yyyy-MM-dd'),
    endDate: format(end, 'yyyy-MM-dd'),
  };
}

/**
 * 获取默认渐进式目标配置
 */
function getDefaultProgressiveGoal(): ProgressiveGoal {
  return {
    id: 'job_target',
    startDate: format(new Date(), 'yyyy-MM-dd'),
    currentJobTarget: 120,
    initialJobTarget: 120,
    targetJobTarget: 300,
    incrementStep: 30,
    incrementInterval: 1,
    adjustmentRule: {
      consecutiveDaysToIncrease: 3,
      consecutiveDaysToDecrease: 2,
      minTarget: 120,
      maxTarget: 300,
    },
    currentConsecutiveMet: 0,
    currentConsecutiveMissed: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
