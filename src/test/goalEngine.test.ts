/**
 * Sprint 2 - 渐进式目标引擎单元测试
 *
 * 测试覆盖：
 * - 目标计算逻辑
 * - 达标检查
 * - 连续达标/未达标统计
 * - 目标调整（递增/递减）
 * - 边界条件（120分钟和300分钟）
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getDailyTarget,
  checkGoalAchievement,
  calculateNextWeekTarget,
  adjustProgressiveGoal,
  getWeekStatsForGoalAdjustment,
  getDailyGoalStatus,
  getWeeklyAchievementRate,
  predictNextWeekTarget,
  shouldAdjustWeekly,
} from '../lib/goalEngine';
import { ProgressiveGoalStorage, DailyGoalStorage, TimeEntryStorage } from '../lib/storage';
import type { WeekStats, ProgressiveGoal, DailyGoal } from '../types';
import { format, parseISO, startOfDay, addDays } from 'date-fns';

// ========== 测试辅助函数 ==========

/**
 * 创建测试用的 DailyGoal
 */
function createTestDailyGoal(
  date: string,
  overrides: Partial<DailyGoal> = {}
): DailyGoal {
  const defaultGoal: DailyGoal = {
    date,
    jobTarget: 120,
    sleepTarget: 300,
    fitnessTarget: 1,
    actualJob: 0,
    actualSleep: 0,
    actualFitness: 0,
    actualWorldcupWatch: 0,
    actualWorldcupAnalysis: 0,
    isGoalMet: {
      job: false,
      sleep: false,
      fitness: false,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return { ...defaultGoal, ...overrides };
}

/**
 * 创建测试用的 ProgressiveGoal
 */
function createTestProgressiveGoal(overrides: Partial<ProgressiveGoal> = {}): ProgressiveGoal {
  const defaultGoal: ProgressiveGoal = {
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

  return { ...defaultGoal, ...overrides };
}

/**
 * 清理 LocalStorage
 */
function clearStorage(): void {
  localStorage.clear();
}

// ========== 测试套件 ==========

describe('渐进式目标引擎', () => {
  beforeEach(() => {
    clearStorage();
    vi.clearAllMocks();
  });

  // ========== 1. 目标计算逻辑测试 ==========

  describe('getDailyTarget - 获取每日目标', () => {
    it('Week 1 应返回固定目标 120 分钟（当没有 DailyGoal 记录时）', () => {
      // 确保没有 ProgressiveGoal 配置
      const target = getDailyTarget(format(new Date(), 'yyyy-MM-dd'), 'job');
      expect(target).toBe(120); // 默认值
    });

    it('应返回 ProgressiveGoal 中配置的当前目标', () => {
      const customTarget = 150;
      const config = createTestProgressiveGoal({ currentJobTarget: customTarget });
      ProgressiveGoalStorage.save(config);

      const target = getDailyTarget(format(new Date(), 'yyyy-MM-dd'), 'job');
      expect(target).toBe(customTarget);
    });

    it('当存在 DailyGoal 时，应返回 DailyGoal 中的目标', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, { jobTarget: 180 });
      DailyGoalStorage.save(dailyGoal);

      const target = getDailyTarget(date, 'job');
      expect(target).toBe(180);
    });

    it('睡眠目标应返回默认值 300 分钟', () => {
      const target = getDailyTarget(format(new Date(), 'yyyy-MM-dd'), 'sleep');
      expect(target).toBe(300);
    });

    it('健身目标应返回默认值 1 次', () => {
      const target = getDailyTarget(format(new Date(), 'yyyy-MM-dd'), 'fitness');
      expect(target).toBe(1);
    });
  });

  // ========== 2. 达标检查测试 ==========

  describe('checkGoalAchievement - 检查目标是否达成', () => {
    it('实际时长 >= 目标时应返回 true', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, {
        jobTarget: 120,
        actualJob: 130,
        isGoalMet: { job: true, sleep: false, fitness: false },
      });
      DailyGoalStorage.save(dailyGoal);

      expect(checkGoalAchievement(date, 'job')).toBe(true);
    });

    it('实际时长 < 目标时应返回 false', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, {
        jobTarget: 120,
        actualJob: 90,
        isGoalMet: { job: false, sleep: false, fitness: false },
      });
      DailyGoalStorage.save(dailyGoal);

      expect(checkGoalAchievement(date, 'job')).toBe(false);
    });

    it('实际时长刚好等于目标时应返回 true', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, {
        jobTarget: 120,
        actualJob: 120,
        isGoalMet: { job: true, sleep: false, fitness: false },
      });
      DailyGoalStorage.save(dailyGoal);

      expect(checkGoalAchievement(date, 'job')).toBe(true);
    });

    it('当没有 DailyGoal 时，应根据实际数据计算', () => {
      const date = format(new Date(), 'yyyy-MM-dd');

      // 添加一条时间记录：130分钟求职
      TimeEntryStorage.add({
        category: 'job',
        startTime: `${date}T09:00:00+08:00`,
        endTime: `${date}T11:10:00+08:00`,
        duration: 130,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // 目标为 120
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      ProgressiveGoalStorage.save(config);

      expect(checkGoalAchievement(date, 'job')).toBe(true);
    });
  });

  describe('getWeekStatsForGoalAdjustment - 获取周统计数据', () => {
    /**
     * 获取本周起始日期（周一）
     */
    function getWeekStart(date: Date): Date {
      const day = date.getDay();
      const diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);
      const monday = new Date(date);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);
      return monday;
    }

    it('应正确统计本周达标天数', () => {
      const today = new Date();
      const monday = getWeekStart(today);
      const weekDates = [];
      for (let i = 0; i < 7; i++) {
        const date = addDays(monday, i);
        weekDates.push(format(date, 'yyyy-MM-dd'));
      }

      // 设置第1-3天达标，第4-7天未达标
      weekDates.forEach((date, index) => {
        const isMet = index < 3;
        DailyGoalStorage.save(
          createTestDailyGoal(date, {
            jobTarget: 120,
            actualJob: isMet ? 120 : 80,
            isGoalMet: {
              job: isMet,
              sleep: false,
              fitness: false,
            },
          })
        );
      });

      const stats = getWeekStatsForGoalAdjustment(today);
      expect(stats.metDaysCount).toBe(3);
      expect(stats.totalDays).toBe(7);
      expect(stats.achievementRate).toBeCloseTo(3 / 7, 2);
    });

    it('应正确计算连续达标天数', () => {
      const today = new Date();
      const monday = getWeekStart(today);
      // 连续3天达标（最后3天：周五、周六、周日）
      for (let i = 4; i < 7; i++) {
        const date = format(addDays(monday, i), 'yyyy-MM-dd');
        DailyGoalStorage.save(
          createTestDailyGoal(date, {
            actualJob: 120,
            isGoalMet: { job: true, sleep: false, fitness: false },
          })
        );
      }

      const stats = getWeekStatsForGoalAdjustment(today);
      expect(stats.consecutiveMet).toBe(3);
      expect(stats.consecutiveMissed).toBe(0);
    });

    it('应正确计算连续未达标天数', () => {
      const today = new Date();
      const monday = getWeekStart(today);
      // 前5天达标，后2天未达标
      for (let i = 0; i < 7; i++) {
        const date = format(addDays(monday, i), 'yyyy-MM-dd');
        const isMet = i < 5; // 前5天达标
        DailyGoalStorage.save(
          createTestDailyGoal(date, {
            actualJob: isMet ? 120 : 80,
            isGoalMet: {
              job: isMet,
              sleep: false,
              fitness: false,
            },
          })
        );
      }

      const stats = getWeekStatsForGoalAdjustment(today);
      expect(stats.consecutiveMet).toBe(0);
      expect(stats.consecutiveMissed).toBe(2);
    });
  });

  // ========== 4. 目标调整逻辑测试 ==========

  describe('adjustProgressiveGoal - 调整渐进式目标', () => {
    it('连续 3 天达标后应增加 30 分钟', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 3,
        consecutiveMissed: 0,
        metDaysCount: 3,
        totalDays: 7,
        achievementRate: 3 / 7,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(150);
    });

    it('连续 2 天未达标后应减少 30 分钟', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 150 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 0,
        consecutiveMissed: 2,
        metDaysCount: 0,
        totalDays: 7,
        achievementRate: 0,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(120);
    });

    it('目标不应低于 120 分钟', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 0,
        consecutiveMissed: 5,
        metDaysCount: 0,
        totalDays: 7,
        achievementRate: 0,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(120); // 保持最低值
    });

    it('目标不应超过 300 分钟', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 300 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 7,
        consecutiveMissed: 0,
        metDaysCount: 7,
        totalDays: 7,
        achievementRate: 1,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(300); // 保持最高值
    });

    it('不满足调整条件时应返回当前配置', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 2, // 不足3天
        consecutiveMissed: 1, // 不足2天
        metDaysCount: 2,
        totalDays: 7,
        achievementRate: 2 / 7,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(120);
    });

    it('递增后不应超过 maxTarget', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 290 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 3,
        consecutiveMissed: 0,
        metDaysCount: 3,
        totalDays: 7,
        achievementRate: 3 / 7,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(300); // 290 + 30 = 320，但被限制在 300
    });

    it('递减后不应低于 minTarget', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 140 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 0,
        consecutiveMissed: 2,
        metDaysCount: 0,
        totalDays: 7,
        achievementRate: 0,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(120); // 140 - 30 = 110，但被限制在 120
    });

    it('达标和未达标同时满足时，优先递增', () => {
      // 边界情况：consecutiveMet=3 且 consecutiveMissed=2
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      const stats: WeekStats = {
        startDate: '2026-06-23',
        endDate: '2026-06-29',
        dailyJobTargets: [],
        dailyJobActuals: [],
        dailyGoalMet: [],
        consecutiveMet: 3,
        consecutiveMissed: 2,
        metDaysCount: 3,
        totalDays: 7,
        achievementRate: 3 / 7,
      };

      const adjusted = adjustProgressiveGoal(config, stats);
      expect(adjusted.currentJobTarget).toBe(150); // 优先递增
    });
  });

  // ========== 5. 目标预测测试 ==========

  describe('predictNextWeekTarget - 预测下周目标', () => {
    /**
     * 获取本周起始日期（周一）
     */
    function getWeekStart(date: Date): Date {
      const day = date.getDay();
      const diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);
      const monday = new Date(date);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);
      return monday;
    }

    it('连续 3 天达标时应预测增加', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      ProgressiveGoalStorage.save(config);

      // 模拟本周连续3天达标（最后3天）
      const today = new Date();
      const monday = getWeekStart(today);
      for (let i = 4; i < 7; i++) {
        const date = format(addDays(monday, i), 'yyyy-MM-dd');
        DailyGoalStorage.save(
          createTestDailyGoal(date, {
            actualJob: 120,
            isGoalMet: { job: true, sleep: false, fitness: false },
          })
        );
      }

      const predicted = predictNextWeekTarget();
      expect(predicted.currentJobTarget).toBe(150);
    });

    it('不满足条件时应保持当前目标', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 120 });
      ProgressiveGoalStorage.save(config);

      const predicted = predictNextWeekTarget();
      expect(predicted.currentJobTarget).toBe(120);
    });
  });

  // ========== 6. 数据持久化测试 ==========

  describe('ProgressiveGoalStorage - 配置持久化', () => {
    it('应能保存和读取配置', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 180 });
      ProgressiveGoalStorage.save(config);

      const loaded = ProgressiveGoalStorage.get();
      expect(loaded).not.toBeNull();
      expect(loaded?.currentJobTarget).toBe(180);
    });

    it('页面刷新后配置应保持不变', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 180 });
      ProgressiveGoalStorage.save(config);

      // 重新获取实例（模拟页面刷新）
      const loaded = ProgressiveGoalStorage.get();
      expect(loaded?.currentJobTarget).toBe(180);
    });

    it('应能重置为默认配置', () => {
      const config = createTestProgressiveGoal({ currentJobTarget: 180 });
      ProgressiveGoalStorage.save(config);

      ProgressiveGoalStorage.reset();
      const reset = ProgressiveGoalStorage.get();
      expect(reset?.currentJobTarget).toBe(120);
    });
  });

  // ========== 7. DailyGoalStatus 测试 ==========

  describe('getDailyGoalStatus - 获取每日目标状态', () => {
    it('应正确计算三个分类的目标状态', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, {
        jobTarget: 120,
        sleepTarget: 300,
        fitnessTarget: 1,
        isGoalMet: {
          job: true,
          sleep: true,
          fitness: true,
        },
      });
      DailyGoalStorage.save(dailyGoal);

      // 添加时间记录以提供实际时长
      TimeEntryStorage.add({
        category: 'job',
        startTime: `${date}T09:00:00+08:00`,
        endTime: `${date}T11:10:00+08:00`,
        duration: 130,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      TimeEntryStorage.add({
        category: 'sleep',
        startTime: `${date}T23:00:00+08:00`,
        endTime: `${date}T04:00:00+08:00`,
        duration: 310,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      TimeEntryStorage.add({
        category: 'fitness',
        startTime: `${date}T18:00:00+08:00`,
        endTime: `${date}T19:00:00+08:00`,
        duration: 60,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const statuses = getDailyGoalStatus(date);
      expect(statuses).toHaveLength(3);

      const jobStatus = statuses.find((s) => s.category === 'job');
      expect(jobStatus).toBeDefined();
      expect(jobStatus?.target).toBe(120);
      expect(jobStatus?.actual).toBe(130);
      expect(jobStatus?.isMet).toBe(true);
      expect(jobStatus?.remaining).toBe(0);

      const sleepStatus = statuses.find((s) => s.category === 'sleep');
      expect(sleepStatus?.isMet).toBe(true);

      const fitnessStatus = statuses.find((s) => s.category === 'fitness');
      expect(fitnessStatus?.isMet).toBe(true);
    });

    it('应正确计算未达标时的剩余时间', () => {
      const date = format(new Date(), 'yyyy-MM-dd');
      const dailyGoal = createTestDailyGoal(date, {
        jobTarget: 120,
        isGoalMet: { job: false, sleep: false, fitness: false },
      });
      DailyGoalStorage.save(dailyGoal);

      // 添加时间记录：80分钟求职
      TimeEntryStorage.add({
        category: 'job',
        startTime: `${date}T09:00:00+08:00`,
        endTime: `${date}T10:20:00+08:00`,
        duration: 80,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const statuses = getDailyGoalStatus(date);
      const jobStatus = statuses.find((s) => s.category === 'job');
      expect(jobStatus?.remaining).toBe(40);
      expect(jobStatus?.isMet).toBe(false);
    });
  });

  // ========== 8. 周达标率测试 ==========

  describe('getWeeklyAchievementRate - 获取周达标率', () => {
    /**
     * 获取本周起始日期（周一）
     */
    function getWeekStart(date: Date): Date {
      const day = date.getDay();
      const diff = date.getDate() - date.getDay() + (date.getDay() === 0 ? -6 : 1);
      const monday = new Date(date);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);
      return monday;
    }

    it('应正确计算本周达标率', () => {
      const today = new Date();
      const monday = getWeekStart(today);
      // 设置本周7天中有5天达标
      for (let i = 0; i < 7; i++) {
        const date = format(addDays(monday, i), 'yyyy-MM-dd');
        const isMet = i < 5;
        DailyGoalStorage.save(
          createTestDailyGoal(date, {
            isGoalMet: {
              job: isMet,
              sleep: false,
              fitness: false,
            },
          })
        );
      }

      const rate = getWeeklyAchievementRate(today);
      expect(rate.jobRate).toBeCloseTo(5 / 7, 2);
    });

    it('本周没有数据时返回 0', () => {
      const rate = getWeeklyAchievementRate(new Date());
      expect(rate.jobRate).toBe(0);
      expect(rate.sleepRate).toBe(0);
      expect(rate.fitnessRate).toBe(0);
    });
  });

  // ========== 9. shouldAdjustWeekly 测试 ==========

  describe('shouldAdjustWeekly - 检查是否需要周度调整', () => {
    it('从未调整过时应返回 true', () => {
      expect(shouldAdjustWeekly()).toBe(true);
    });

    it('7天内调整过应返回 false', () => {
      const config = createTestProgressiveGoal({
        lastAdjustmentDate: format(new Date(), 'yyyy-MM-dd'),
      });
      ProgressiveGoalStorage.save(config);

      expect(shouldAdjustWeekly()).toBe(false);
    });

    it('超过7天应返回 true', () => {
      const pastDate = format(addDays(new Date(), -8), 'yyyy-MM-dd');
      const config = createTestProgressiveGoal({
        lastAdjustmentDate: pastDate,
      });
      ProgressiveGoalStorage.save(config);

      expect(shouldAdjustWeekly()).toBe(true);
    });
  });
});
