/**
 * LifeBalance - 本周数据汇总
 *
 * 功能：
 * - 显示本周累计各分类次数/时长
 * - 显示日均值
 * - 简单的柱状图或进度条对比
 * - 可以按周查看（本周/上周切换，MVP 先只做本周）
 * - 实时更新（自动刷新 + storage 监听）
 *
 * 完成时间：2026-06-25
 * 版本：1.0.0
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardBody, ProgressBar } from '../common';
import { useTimeStore } from '../../store';
import { calculateWeeklyStats, getWeekEntries } from '../../lib/queries';
import { format, parseISO } from 'date-fns';
import { UserSettingsStorage } from '../../lib/storage';
import { formatDuration, getFitnessDisplay } from '../../lib/utils';
import type { WeeklyStats } from '../../types';

// ========== 辅助函数 ==========

/**
 * 格式化日期范围
 */
function formatDateRange(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  return `${format(start, 'M月d日')} - ${format(end, 'M月d日')}`;
}

// ========== 分类配置 ==========

interface CategoryConfig {
  id: keyof WeeklyStats['totals'];
  label: string;
  icon: string;
  color: string;
  target: number; // 次数或分钟，0 表示无目标
}


const CATEGORIES: CategoryConfig[] = [
  {
    id: 'job',
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
    target: 35,  // 每周完成35次（每天5次 * 7天）
  },
  {
    id: 'worldcupWatch',
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
    target: 21,  // 每周观赛21次（每天3次 * 7天）
  },
  {
    id: 'worldcupAnalysis',
    label: '分析',
    icon: '📊',
    color: 'bg-emerald-500',
    target: 0,  // 无目标，只有上限
  },
  {
    id: 'sleep',
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
    target: 7,  // 每周睡眠7次（每天1次 * 7天）
  },
  {
    id: 'fitness',
    label: '健身',
    icon: '🏋️',
    color: 'bg-orange-500',
    target: UserSettingsStorage.get().fitnessTargetPerWeek, // 每周目标次数
  },
];

// ========== 组件 ==========

export const WeekSummary: React.FC = () => {
  const { refreshEntries, entries: storeEntries } = useTimeStore();
  const [weekStats, setWeekStats] = useState(() => calculateWeeklyStats());
  const [entries, setEntries] = useState(() => getWeekEntries());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // 刷新数据
  const refreshData = useCallback(() => {
    refreshEntries();
    setWeekStats(calculateWeeklyStats());
    setEntries(getWeekEntries());
  }, [refreshEntries]);

  // 当 store 的 entries 变化时（同一标签页内录入数据后），自动刷新
  useEffect(() => {
    if (storeEntries.length > 0) {
      refreshData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeEntries.length]);

  // 定时刷新（每10秒）
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshData]);

  // 监听 storage 变化（实现实时更新）
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // 只响应 LifeBalance 的存储变化
      if (e.key && e.key.startsWith('lifebalance_')) {
        refreshData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshData]);

  // 手动刷新
  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // 计算本周总时长
  const totalDuration = Object.values(weekStats.totals).reduce(
    (sum: number, val: number) => sum + val,
    0
  );

  const activeDays = new Set(
    weekStats.dailyStats.filter((day) => day.totalEntries > 0).map((day) => day.date)
  ).size;

  // 使用实际活跃天数计算日均（最少为1避免除以0）
  const daysWithData = Math.max(activeDays, 1);

  // 计算健身达标天数
  const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
  // 计算睡眠达标天数
  const sleepGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.sleep).length;

  return (
    <div className="space-y-4">
      {/* 标题和刷新按钮 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">本周数据</h2>
          <p className="text-sm text-gray-600 mt-1">
            {formatDateRange(weekStats.startDate, weekStats.endDate)}
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className={`
            text-sm text-blue-600 hover:text-blue-700 font-medium
            transition-all duration-200
            ${isRefreshing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          {isRefreshing ? '🔄 刷新中...' : '🔄 刷新'}
        </button>
      </div>

      {/* 本周总览卡片 */}
      <Card className="animate-fade-in">
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* 活跃天数 */}
            <div>
              <p className="text-sm text-gray-600 mb-1">活跃天数</p>
              <p className="text-2xl font-bold text-gray-900">{activeDays} / 7 天</p>
            </div>

            {/* 总记录数 */}
            <div>
              <p className="text-sm text-gray-600 mb-1">记录总数</p>
              <p className="text-2xl font-bold text-gray-900">{entries.length}</p>
            </div>

            {/* 总时长 */}
            <div>
              <p className="text-sm text-gray-600 mb-1">总时长</p>
              <p className="text-2xl font-bold text-gray-900">{formatDuration(totalDuration)}</p>
            </div>

            {/* 日均时长 */}
            <div>
              <p className="text-sm text-gray-600 mb-1">日均时长</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatDuration(Math.round(totalDuration / daysWithData))}
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 各分类累计 - 响应式网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {CATEGORIES.map((category) => {
          const duration = weekStats.totals[category.id];
          const dailyAvg = Math.round(duration / daysWithData);

          // 计算次数统计
          const count = weekStats.counts[category.id] || 0;

          // 健身特殊处理：使用次数
          let progress: number;
          let isGoalMet: boolean;
          let displayActual: string;
          let displayTarget: string;
          let fitnessDisplay: ReturnType<typeof getFitnessDisplay> | null = null;

          if (category.id === 'fitness') {
            // 健身：计算本周总次数
            const totalFitnessCount = weekStats.dailyStats.reduce(
              (sum, day) => sum + day.fitnessCount,
              0
            );
            const weeklyTargetCount = category.target;

            displayActual = `${totalFitnessCount}次`;
            displayTarget = `${weeklyTargetCount}次`;

            progress =
              weeklyTargetCount > 0
                ? Math.min((totalFitnessCount / weeklyTargetCount) * 100, 100)
                : 0;
            isGoalMet = weeklyTargetCount > 0 && totalFitnessCount >= weeklyTargetCount;

            fitnessDisplay = getFitnessDisplay(totalFitnessCount, weeklyTargetCount);
          } else if (category.id === 'worldcupAnalysis') {
            // 分析：只显示实际时长和上限，不显示目标
            displayActual = formatDuration(duration);
            displayTarget = '';
            progress = 0;
            isGoalMet = false;
          } else {
            // 其他分类：按次数计算
            progress = category.target > 0 ? Math.min((count / category.target) * 100, 100) : 0;
            isGoalMet = category.target > 0 && count >= category.target;
            displayActual = `${count}次`;
            displayTarget = `${category.target}次`;
          }

          const hasData =
            category.id === 'fitness'
              ? weekStats.dailyStats.some((d) => d.fitnessCount > 0)
              : category.id === 'worldcupAnalysis'
                ? duration > 0
                : count > 0;

          // 跳过无目标且无数据的分类（worldcupAnalysis 除外，始终显示）
          if (category.target === 0 && !hasData && category.id !== 'worldcupAnalysis') {
            return null;
          }

          return (
            <Card
              key={category.id}
              className="animate-slide-up hover:shadow-lg transition-shadow duration-200"
            >
              <CardBody className="py-4">
                <div className="space-y-3">
                  {/* 分类标题和累计 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-medium text-gray-900">{category.label}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{displayActual}</p>
                      {/* 健身不显示"日均"，其他分类显示 */}
                      {category.id !== 'fitness' && (
                        <p className="text-xs text-gray-500">日均 {formatDuration(dailyAvg)}</p>
                      )}
                    </div>
                  </div>

                  {/* 进度条（仅显示有目标的分类） */}
                  {category.target > 0 && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-600">
                        <span>目标: {displayTarget}</span>
                        {fitnessDisplay ? (
                          <span className={fitnessDisplay.color}>
                            {fitnessDisplay.icon} {fitnessDisplay.message}
                          </span>
                        ) : (
                          <span className={isGoalMet ? 'text-green-600 font-semibold' : ''}>
                            {Math.round(progress)}%
                          </span>
                        )}
                      </div>
                      <ProgressBar
                        value={progress}
                        variant={isGoalMet ? 'success' : 'primary'}
                        size="sm"
                        className="w-full"
                      />
                    </div>
                  )}

                  {/* 无目标分类的提示 */}
                  {category.target === 0 && hasData && category.id !== 'worldcupAnalysis' && (
                    <div className="text-xs text-gray-500 italic">暂无目标</div>
                  )}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* 达标情况统计 */}
      <Card className="animate-fade-in">
        <CardBody>
          <h3 className="font-semibold text-gray-900 mb-3">达标情况</h3>
          <div className="grid grid-cols-3 gap-4">
            {/* 求职达标天数 */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">求职达标</p>
              <p className="text-xl font-bold text-gray-900">{weekStats.jobGoalMetDays} / 7 天</p>
            </div>

            {/* 睡眠达标天数 */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">睡眠达标</p>
              <p className="text-xl font-bold text-gray-900">{sleepGoalMetDays} / 7 天</p>
            </div>

            {/* 健身达标天数 */}
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-1">健身达标</p>
              <p className="text-xl font-bold text-gray-900">{fitnessGoalMetDays} / 7 天</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 无数据的提示 */}
      {entries.length === 0 && (
        <Card className="animate-fade-in">
          <CardBody>
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg mb-2">本周还没有任何记录</p>
              <p className="text-sm text-gray-400">开始记录你的时间，追踪每一周的成长</p>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
