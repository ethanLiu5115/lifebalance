/**
 * Bug #16 - 本周标签页无法实时展示
 *
 * 根因：getWeekEntries() 和 calculateWeeklyStats() 中的周起始日计算
 * 在周日（getDay() === 0）时错误地跳转到下周一，导致本周数据查找失败。
 *
 * 测试覆盖：
 * - 周日时 getWeekEntries() 返回正确的本周数据
 * - 其他日期不受影响
 * - calculateWeeklyStats() 周日统计正确
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  getWeekEntries,
  calculateWeeklyStats,
} from '../lib/queries';
import { TimeEntryStorage, DailyGoalStorage } from '../lib/storage';
import { format, parseISO } from 'date-fns';

// ========== 测试辅助函数 ==========

/**
 * 创建测试用时间记录
 */
function createMockEntry(
  date: string,
  category: 'job' | 'sleep' | 'fitness' | 'worldcup_watch' | 'worldcup_analysis',
  duration: number = 60
) {
  return {
    id: `test-${Date.now()}-${Math.random()}`,
    category,
    startTime: `${date}T10:00:00+08:00`,
    endTime: `${date}T11:00:00+08:00`,
    duration,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * 清理测试数据
 */
function cleanupTestData() {
  const storageKey = 'lifebalance_time_entries';
  localStorage.removeItem(storageKey);
  localStorage.removeItem('lifebalance_daily_goals');
}

// ========== 测试用例 ==========

describe('Bug #16 - 本周标签页周日数据展示', () => {
  beforeEach(() => {
    cleanupTestData();
  });

  afterEach(() => {
    cleanupTestData();
  });

  describe('getWeekEntries() - 周日边界修复', () => {
    it('周日（June 28, 2026）应返回 June 22 ~ June 28 的数据', () => {
      // June 28, 2026 是周日
      // 本周（周一为起点）：June 22 (Mon) ~ June 28 (Sun)
      const weekEntries = [
        createMockEntry('2026-06-22', 'job'), // Mon
        createMockEntry('2026-06-23', 'job'), // Tue
        createMockEntry('2026-06-24', 'sleep'), // Wed
        createMockEntry('2026-06-25', 'fitness'), // Thu
        createMockEntry('2026-06-26', 'job'), // Fri
        createMockEntry('2026-06-27', 'job'), // Sat
        createMockEntry('2026-06-28', 'job'), // Sun (今天)
      ];

      // 保存所有记录
      weekEntries.forEach((entry) => {
        TimeEntryStorage.add(entry);
      });

      // 以周日（June 28）为参考日期，查询本周数据
      const referenceDate = new Date(2026, 5, 28); // Sunday June 28
      const result = getWeekEntries(referenceDate);

      // 应该返回全部 7 条记录
      expect(result.length).toBe(7);
    });

    it('周日不应返回下周（June 29 ~ July 5）的数据', () => {
      // 本周（June 22-28）数据
      const thisWeekEntries = [
        createMockEntry('2026-06-22', 'job'),
        createMockEntry('2026-06-23', 'job'),
        createMockEntry('2026-06-28', 'job'),
      ];

      // 下周（June 29 - July 5）数据
      const nextWeekEntries = [
        createMockEntry('2026-06-29', 'job'),
        createMockEntry('2026-06-30', 'job'),
      ];

      thisWeekEntries.forEach((entry) => TimeEntryStorage.add(entry));
      nextWeekEntries.forEach((entry) => TimeEntryStorage.add(entry));

      // 以周日（June 28）为参考日期
      const referenceDate = new Date(2026, 5, 28);
      const result = getWeekEntries(referenceDate);

      // 应该只返回本周数据（3条），不包含下周数据
      expect(result.length).toBe(3);
      result.forEach((entry) => {
        const entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd');
        expect(entryDate >= '2026-06-22').toBe(true);
        expect(entryDate <= '2026-06-28').toBe(true);
      });
    });

    it('非周日时周范围计算不受影响（周三 June 25）', () => {
      const entries = [
        createMockEntry('2026-06-22', 'job'), // Mon
        createMockEntry('2026-06-23', 'job'), // Tue
        createMockEntry('2026-06-24', 'job'), // Wed
        createMockEntry('2026-06-25', 'job'), // Thu (today)
        createMockEntry('2026-06-26', 'job'), // Fri
        createMockEntry('2026-06-27', 'job'), // Sat
      ];

      entries.forEach((entry) => TimeEntryStorage.add(entry));

      // 以周四（June 25）为参考日期
      const referenceDate = new Date(2026, 5, 25);
      const result = getWeekEntries(referenceDate);

      expect(result.length).toBe(6);
    });

    it('周一（June 22）应返回 June 22 ~ June 28 的数据', () => {
      const entries = [
        createMockEntry('2026-06-22', 'job'), // Mon (今天)
        createMockEntry('2026-06-23', 'job'), // Tue
        createMockEntry('2026-06-28', 'job'), // Sun
      ];

      entries.forEach((entry) => TimeEntryStorage.add(entry));

      const referenceDate = new Date(2026, 5, 22); // Monday June 22
      const result = getWeekEntries(referenceDate);

      expect(result.length).toBe(3);
    });
  });

  describe('calculateWeeklyStats() - 周日统计修复', () => {
    it('周日统计应包含 June 22 ~ June 28 的所有数据', () => {
      const entries = [
        createMockEntry('2026-06-22', 'job', 120),
        createMockEntry('2026-06-23', 'job', 120),
        createMockEntry('2026-06-24', 'sleep', 300),
        createMockEntry('2026-06-25', 'fitness', 30),
        createMockEntry('2026-06-26', 'job', 120),
        createMockEntry('2026-06-27', 'sleep', 300),
        createMockEntry('2026-06-28', 'job', 120), // Sun (今天)
      ];

      entries.forEach((entry) => TimeEntryStorage.add(entry));

      const referenceDate = new Date(2026, 5, 28); // Sunday June 28
      const stats = calculateWeeklyStats(referenceDate);

      // 验证周范围
      expect(stats.startDate).toBe('2026-06-22');
      expect(stats.endDate).toBe('2026-06-28');

      // 验证每天都有数据
      expect(stats.dailyStats.length).toBe(7);
      stats.dailyStats.forEach((day) => {
        expect(day.totalEntries).toBeGreaterThan(0);
      });

      // 验证累计时长
      expect(stats.totals.job).toBe(480); // 120*4
      expect(stats.totals.sleep).toBe(600); // 300*2
      expect(stats.totals.fitness).toBe(1);  // fitness 现在是次数而不是时长
    });

    it('周日统计不应包含下周（June 29+）的数据', () => {
      const thisWeekEntries = [
        createMockEntry('2026-06-22', 'job', 120),
        createMockEntry('2026-06-28', 'job', 120),
      ];

      const nextWeekEntries = [
        createMockEntry('2026-06-29', 'job', 120),
        createMockEntry('2026-06-30', 'job', 120),
      ];

      thisWeekEntries.forEach((e) => TimeEntryStorage.add(e));
      nextWeekEntries.forEach((e) => TimeEntryStorage.add(e));

      const referenceDate = new Date(2026, 5, 28);
      const stats = calculateWeeklyStats(referenceDate);

      // 本周 job 应为 240（2条 * 120），不应包含下周的 240
      expect(stats.totals.job).toBe(240);
    });
  });
});
