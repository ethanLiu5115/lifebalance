/**
 * LifeBalance - Zustand 状态管理
 *
 * 包含：
 * - TimeStore: 时间追踪状态
 */

import { create } from 'zustand';
import type { TimeEntry, TimeCategory, FitnessMode } from '../types';
import { TimeEntryStorage } from '../lib/storage';
import { getTodayEntries, getWeekEntries, updateDailyGoal } from '../lib/queries';

// ========== TimeStore ==========

interface CurrentTimer {
  category: TimeCategory;
  startTime: Date;
  isRunning: boolean;
}

interface TimeStore {
  // State
  entries: TimeEntry[];
  currentTimer: CurrentTimer | null;

  // Actions
  startTimer: (category: TimeCategory) => void;
  stopTimer: (note?: string, fitnessMode?: FitnessMode) => TimeEntry | null;
  addManualEntry: (entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>) => TimeEntry | null;
  deleteEntry: (id: string) => boolean;
  getTodayEntries: () => TimeEntry[];
  getWeekEntries: () => TimeEntry[];
  refreshEntries: () => void;
}

export const useTimeStore = create<TimeStore>((set, get) => ({
  // Initial State
  entries: [],
  currentTimer: null,

  // ========== Actions ==========

  /**
   * 开始计时
   *
   * @param category - 时间类别
   */
  startTimer: (category: TimeCategory) => {
    const { currentTimer } = get();

    // 如果已有计时器在运行，先停止
    if (currentTimer && currentTimer.isRunning) {
      get().stopTimer();
    }

    const newTimer: CurrentTimer = {
      category,
      startTime: new Date(),
      isRunning: true,
    };

    set({ currentTimer: newTimer });
  },

  /**
   * 停止计时
   *
   * @param note - 备注（可选）
   * @param fitnessMode - 健身模式（可选）
   * @returns 创建的时间记录，失败返回 null
   */
  stopTimer: (note?: string, fitnessMode?: FitnessMode) => {
    const { currentTimer } = get();

    if (!currentTimer || !currentTimer.isRunning) {
      return null;
    }

    const endTime = new Date();
    const duration = Math.floor(
      (endTime.getTime() - currentTimer.startTime.getTime()) / (1000 * 60)
    );

    // 至少1分钟才保存
    if (duration < 1) {
      console.warn('Duration too short, not saved');
      set({ currentTimer: null });
      return null;
    }

    // 创建时间记录
    const entryData = {
      category: currentTimer.category,
      startTime: currentTimer.startTime.toISOString(),
      endTime: endTime.toISOString(),
      duration,
      note,
      ...(currentTimer.category === 'fitness' ? { fitnessMode } : {}),
    };

    const result = TimeEntryStorage.add(entryData);

    if (result.success && result.data) {
      // 更新状态
      const entries = get().entries;
      set({
        entries: [...entries, result.data],
        currentTimer: null,
      });

      // 更新今日目标
      updateDailyGoal();

      return result.data;
    }

    set({ currentTimer: null });
    return null;
  },

  /**
   * 手动添加时间记录
   *
   * @param entry - 时间记录数据（不含 id, createdAt, updatedAt）
   * @returns 创建的时间记录，失败返回 null
   */
  addManualEntry: (entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const result = TimeEntryStorage.add(entry);

    if (result.success && result.data) {
      const entries = get().entries;
      set({ entries: [...entries, result.data] });

      // 更新今日目标
      updateDailyGoal();

      return result.data;
    }

    return null;
  },

  /**
   * 删除时间记录
   *
   * @param id - 记录 ID
   * @returns 是否删除成功
   */
  deleteEntry: (id: string) => {
    const result = TimeEntryStorage.delete(id);

    if (result.success) {
      const entries = get().entries;
      set({ entries: entries.filter((e) => e.id !== id) });

      // 更新今日目标
      updateDailyGoal();

      return true;
    }

    return false;
  },

  /**
   * 获取今日时间记录
   *
   * @returns 今日时间记录数组
   */
  getTodayEntries: () => {
    const todayEntries = getTodayEntries();
    set({ entries: todayEntries });
    return todayEntries;
  },

  /**
   * 获取本周时间记录
   *
   * @returns 本周时间记录数组
   */
  getWeekEntries: () => {
    const weekEntries = getWeekEntries();
    set({ entries: weekEntries });
    return weekEntries;
  },

  /**
   * 刷新时间记录（从 LocalStorage 重新加载）
   */
  refreshEntries: () => {
    const todayEntries = getTodayEntries();
    set({ entries: todayEntries });
  },
}));
