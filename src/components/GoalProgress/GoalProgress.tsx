/**
 * LifeBalance - 目标进度展示组件
 *
 * 功能：
 * - 显示今日目标进度条
 * - 显示距离目标的剩余时间
 * - 显示是否达标（✅/❌）
 * - 显示本周达标率
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Card, CardHeader, CardBody } from '../common/Card';
import { ProgressBar } from '../common/ProgressBar';
import {
  getDailyGoalStatus,
  getWeeklyAchievementRate,
  type DailyGoalStatus,
} from '../../lib/goalEngine';
import { format } from 'date-fns';
import { getFitnessDisplay } from '../../lib/utils';

// ========== 类型定义 ==========

interface CategoryProgress {
  category: 'job' | 'sleep' | 'fitness';
  label: string;
  icon: string;
  color: string;
  target: number;
  actual: number;
  percentage: number;
  isMet: boolean;
  remaining: number;
}

// ========== 辅助函数 ==========

/**
 * 格式化分钟数为可读文本
 */
function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`;
  }
  return `${mins}分钟`;
}

/**
 * 根据类别获取颜色类名
 */
function getCategoryColor(category: string): string {
  switch (category) {
    case 'job':
      return 'bg-blue-500';
    case 'sleep':
      return 'bg-indigo-500';
    case 'fitness':
      return 'bg-green-500';
    default:
      return 'bg-gray-500';
  }
}

/**
 * 根据类别获取文字颜色
 */
function getCategoryTextColor(category: string): string {
  switch (category) {
    case 'job':
      return 'text-blue-600';
    case 'sleep':
      return 'text-indigo-600';
    case 'fitness':
      return 'text-green-600';
    default:
      return 'text-gray-600';
  }
}

// ========== 子组件 ==========

/**
 * 单个分类进度卡片
 */
const CategoryProgressCard: React.FC<{ data: CategoryProgress }> = ({ data }) => {
  // 健身类别使用特殊的状态显示
  const isFitness = data.category === 'fitness';
  const fitnessDisplay = isFitness ? getFitnessDisplay(data.actual, data.target) : null;
  const progressVariant = data.isMet ? 'success' : 'warning';
  const displayPercentage = Math.min(100, Math.round(data.percentage));

  return (
    <div
      className={`p-4 rounded-lg border ${data.isMet ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}
    >
      {/* 标题行 */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{data.icon}</span>
          <span className="font-medium text-gray-800">{data.label}</span>
        </div>
        <div
          className={`text-lg ${isFitness ? fitnessDisplay!.color : data.isMet ? 'text-green-600' : 'text-gray-400'}`}
        >
          {isFitness ? (
            <span className="flex items-center gap-1">
              <span>{fitnessDisplay!.icon}</span>
              <span className="text-sm font-medium">{fitnessDisplay!.message}</span>
            </span>
          ) : data.isMet ? (
            '✅'
          ) : (
            '❌'
          )}
        </div>
      </div>

      {/* 进度条或状态显示 */}
      {isFitness ? (
        <div className="mb-3">
          <div
            className={`text-sm font-medium ${fitnessDisplay!.color} text-center py-2 bg-gray-50 rounded`}
          >
            {fitnessDisplay!.message}
          </div>
        </div>
      ) : (
        <div className="mb-3">
          <ProgressBar value={displayPercentage} variant={progressVariant} showLabel size="md" />
        </div>
      )}

      {/* 详细数据 */}
      <div className="flex justify-between text-sm">
        <div>
          <span className="text-gray-500">实际：</span>
          <span className={`font-semibold ${getCategoryTextColor(data.category)}`}>
            {data.category === 'fitness' ? `${data.actual}次` : formatMinutes(data.actual)}
          </span>
        </div>
        <div>
          <span className="text-gray-500">目标：</span>
          <span className="font-semibold text-gray-700">
            {data.category === 'fitness' ? `${data.target}次` : formatMinutes(data.target)}
          </span>
        </div>
      </div>

      {/* 剩余时间 */}
      {!data.isMet && data.remaining > 0 && !isFitness && (
        <div className="mt-2 text-sm text-orange-600 text-center bg-orange-50 py-1 rounded">
          还差 {data.category === 'fitness' ? `${data.remaining}次` : formatMinutes(data.remaining)}
        </div>
      )}
    </div>
  );
};

// ========== 主组件 ==========

export const GoalProgress: React.FC = () => {
  // ========== 状态管理 ==========
  const [todayStatus, setTodayStatus] = useState<DailyGoalStatus[]>([]);
  const [weeklyRate, setWeeklyRate] = useState<{
    jobRate: number;
    sleepRate: number;
    fitnessRate: number;
    startDate: string;
    endDate: string;
  } | null>(null);
  const [todayStr, setTodayStr] = useState<string>('');

  // ========== 数据加载 ==========
  const loadData = useCallback(() => {
    const today = format(new Date(), 'yyyy-MM-dd');
    setTodayStr(today);

    // 加载今日目标状态
    const status = getDailyGoalStatus(today);
    setTodayStatus(status);

    // 加载本周达标率
    const rate = getWeeklyAchievementRate();
    setWeeklyRate(rate);
  }, []);

  useEffect(() => {
    loadData();

    // 每分钟刷新一次数据
    const interval = setInterval(loadData, 60000);

    return () => clearInterval(interval);
  }, [loadData]);

  // ========== 计算属性 ==========

  /**
   * 达标分类数量
   */
  const metCount = useMemo(() => {
    return todayStatus.filter((status) => status.isMet).length;
  }, [todayStatus]);

  // ========== 渲染辅助函数 ==========

  /**
   * 渲染今日概览卡片
   */
  const renderTodayOverview = () => {
    const overviewData = [
      { label: '总目标', value: '3项' },
      { label: '已达成', value: `${metCount}项`, highlight: true },
      { label: '日期', value: format(new Date(), 'M月d日') },
    ];

    return (
      <Card>
        <CardBody>
          <div className="grid grid-cols-3 gap-4 text-center">
            {overviewData.map((item, index) => (
              <div key={index}>
                <div className="text-sm text-gray-500 mb-1">{item.label}</div>
                <div
                  className={`text-2xl font-bold ${item.highlight ? 'text-green-600' : 'text-gray-800'}`}
                >
                  {item.value}
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    );
  };

  /**
   * 渲染分类进度卡片
   */
  const renderCategoryProgress = () => {
    if (todayStatus.length === 0) return null;

    const categoryData: CategoryProgress[] = todayStatus.map((status) => ({
      category: status.category,
      label: getCategoryLabel(status.category),
      icon: getCategoryIcon(status.category),
      color: getCategoryColor(status.category),
      target: status.target,
      actual: status.actual,
      percentage: status.target > 0 ? (status.actual / status.target) * 100 : 0,
      isMet: status.isMet,
      remaining: status.remaining,
    }));

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {categoryData.map((data, index) => (
          <CategoryProgressCard key={index} data={data} />
        ))}
      </div>
    );
  };

  /**
   * 渲染本周达标率统计
   */
  const renderWeeklyStats = () => {
    if (!weeklyRate) return null;

    const stats = [
      {
        label: '求职达标率',
        rate: weeklyRate.jobRate,
        color: 'bg-blue-500',
        textColor: 'text-blue-600',
        bgColor: 'bg-blue-50',
      },
      {
        label: '睡眠达标率',
        rate: weeklyRate.sleepRate,
        color: 'bg-indigo-500',
        textColor: 'text-indigo-600',
        bgColor: 'bg-indigo-50',
      },
      {
        label: '健身达标率',
        rate: weeklyRate.fitnessRate,
        color: 'bg-green-500',
        textColor: 'text-green-600',
        bgColor: 'bg-green-50',
      },
    ];

    return (
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-800">本周达标率</h3>
          <p className="text-sm text-gray-500 mt-1">
            {weeklyRate.startDate} ~ {weeklyRate.endDate}
          </p>
        </CardHeader>
        <CardBody>
          <div className="space-y-4">
            {stats.map((stat, index) => {
              const percentage = Math.round(stat.rate * 100);
              return (
                <div key={index}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">{stat.label}</span>
                    <span className={`text-lg font-bold ${stat.textColor}`}>{percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${stat.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardBody>
      </Card>
    );
  };

  /**
   * 渲染趋势指示器
   */
  const renderTrendIndicator = () => {
    if (!weeklyRate) return null;

    // 简单的趋势计算：比较今天和本周平均水平
    const todayJob = todayStatus.find((s) => s.category === 'job');
    const weeklyJobRate = weeklyRate.jobRate;

    let trend: 'up' | 'down' | 'stable' = 'stable';
    let trendText = '与本周一致';
    let trendColor = 'text-gray-500';

    if (todayJob) {
      const todayPercentage = todayJob.target > 0 ? todayJob.actual / todayJob.target : 0;

      if (todayPercentage > weeklyJobRate + 0.1) {
        trend = 'up';
        trendText = '高于本周平均';
        trendColor = 'text-green-600';
      } else if (todayPercentage < weeklyJobRate - 0.1) {
        trend = 'down';
        trendText = '低于本周平均';
        trendColor = 'text-red-600';
      }
    }

    return (
      <div className="flex items-center justify-center space-x-2 text-sm">
        <span className="text-gray-500">今日趋势:</span>
        <span className={`font-medium ${trendColor}`}>
          {trend === 'up' ? '📈' : trend === 'down' ? '📉' : '➡️'} {trendText}
        </span>
      </div>
    );
  };

  // ========== 加载状态 ==========
  if (todayStatus.length === 0 || !weeklyRate) {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  // ========== 主渲染 ==========
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">今日进度</h2>
        <div className="text-sm text-gray-500">{todayStr}</div>
      </div>

      {/* 今日概览 */}
      {renderTodayOverview()}

      {/* 今日趋势 */}
      {renderTrendIndicator()}

      {/* 分类进度卡片 */}
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4">分类详情</h3>
        {renderCategoryProgress()}
      </div>

      {/* 本周达标率 */}
      {renderWeeklyStats()}
    </div>
  );
};

// ========== 辅助函数 ==========

/**
 * 获取分类标签
 */
function getCategoryLabel(category: string): string {
  switch (category) {
    case 'job':
      return '求职';
    case 'sleep':
      return '睡眠';
    case 'fitness':
      return '健身';
    default:
      return category;
  }
}

/**
 * 获取分类图标
 */
function getCategoryIcon(category: string): string {
  switch (category) {
    case 'job':
      return '💼';
    case 'sleep':
      return '💤';
    case 'fitness':
      return '🏋️';
    default:
      return '📊';
  }
}

export default GoalProgress;
