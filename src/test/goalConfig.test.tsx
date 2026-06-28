/**
 * Sprint 2 - 目标配置组件测试（简化版）
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { GoalConfig } from '../components/GoalConfig/GoalConfig';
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

describe('GoalConfig 组件', () => {
  beforeEach(() => {
    clearStorage();
    vi.clearAllMocks();
    // 设置默认的渐进式目标配置
    ProgressiveGoalStorage.save({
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
    });
  });

  it('应渲染目标配置标题', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('目标配置')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示当前目标卡片', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('当前目标')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示下周预测卡片', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('下周预测')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示本周达标率统计', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('本周达标率')).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应显示当前目标值 120', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      // 检查是否存在包含 "120" 的文本（可能多次出现）
      const elements = screen.getAllByText('120');
      expect(elements.length).toBeGreaterThan(0);
    }, { timeout: 3000 });
  });

  it('应显示调整规则说明', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('调整规则')).toBeInTheDocument();
      expect(screen.getByText(/连续 3 天达标/)).toBeInTheDocument();
      expect(screen.getByText(/连续 2 天未达标/)).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('应能点击修改按钮进入编辑模式', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('修改')).toBeInTheDocument();
    }, { timeout: 3000 });

    const editButton = screen.getByText('修改');
    fireEvent.click(editButton);

    await waitFor(() => {
      expect(screen.getByText('保存')).toBeInTheDocument();
      expect(screen.getByText('取消')).toBeInTheDocument();
    });
  });

  it('应能保存修改后的目标', async () => {
    render(<GoalConfig />);

    // 等待加载完成
    await waitFor(() => {
      expect(screen.getByText('修改')).toBeInTheDocument();
    }, { timeout: 3000 });

    // 进入编辑模式
    fireEvent.click(screen.getByText('修改'));

    // 修改目标值
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '150' } });

    // 保存
    fireEvent.click(screen.getByText('保存'));

    await waitFor(() => {
      // 应显示新的目标值
      const elements = screen.getAllByText('150');
      expect(elements.length).toBeGreaterThan(0);
    });

    // 验证数据持久化
    const config = ProgressiveGoalStorage.get();
    expect(config?.currentJobTarget).toBe(150);
  });

  it('应显示调整历史', async () => {
    render(<GoalConfig />);
    await waitFor(() => {
      expect(screen.getByText('调整历史')).toBeInTheDocument();
    }, { timeout: 3000 });
  });
});
