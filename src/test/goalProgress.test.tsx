/**
 * Sprint 2 - 目标进度展示组件测试（简化版）
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { GoalProgress } from '../components/GoalProgress/GoalProgress';
import { ProgressiveGoalStorage, DailyGoalStorage, TimeEntryStorage } from '../lib/storage';
import { format, addDays, startOfDay } from 'date-fns';
import type { DailyGoal } from '../types';

function clearStorage(): void {
  localStorage.clear();
}

function createTestDailyGoal(date: string, overrides: Partial<DailyGoal> = {}): DailyGoal {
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

describe('GoalProgress 组件', () => {
  beforeEach(() => {
    clearStorage();
    vi.clearAllMocks();
  });

  it('应渲染今日进度标题', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      expect(screen.getByText('今日进度')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示今日概览卡片', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      expect(screen.getByText('总目标')).toBeInTheDocument();
      expect(screen.getByText('已达成')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示三个分类进度卡片', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      expect(screen.getByText('求职')).toBeInTheDocument();
      expect(screen.getByText('睡眠')).toBeInTheDocument();
      expect(screen.getByText('健身')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示本周达标率统计', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      expect(screen.getByText('本周达标率')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('达标时显示 ✅ 图标', async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    DailyGoalStorage.save(
      createTestDailyGoal(today, {
        jobTarget: 120,
        actualJob: 150,
        isGoalMet: { job: true, sleep: false, fitness: false },
      })
    );

    render(<GoalProgress />);
    await waitFor(() => {
      const checkIcons = screen.getAllByText('✅');
      expect(checkIcons.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('未达标时显示 ❌ 图标', async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    DailyGoalStorage.save(
      createTestDailyGoal(today, {
        jobTarget: 120,
        actualJob: 80,
        isGoalMet: { job: false, sleep: false, fitness: false },
      })
    );

    render(<GoalProgress />);
    await waitFor(() => {
      const crossIcons = screen.getAllByText('❌');
      expect(crossIcons.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('未达标时显示剩余时间提示', async () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    DailyGoalStorage.save(
      createTestDailyGoal(today, {
        jobTarget: 120,
        actualJob: 80,
        isGoalMet: { job: false, sleep: false, fitness: false },
      })
    );

    render(<GoalProgress />);
    await waitFor(() => {
      // 使用 getAllByText 因为可能多个分类都未达标
      const remainingTexts = screen.getAllByText(/还差/);
      expect(remainingTexts.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('显示今日日期', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      const today = format(new Date(), 'yyyy-MM-dd');
      expect(screen.getByText(today)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('显示趋势指示器', async () => {
    render(<GoalProgress />);
    await waitFor(() => {
      expect(screen.getByText(/今日趋势/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});
