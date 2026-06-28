/**
 * LifeBalance - 今日数据汇总
 *
 * 功能：
 * - 显示今日各分类总时长
 * - 显示求职进度条（对比目标 5 次）
 * - 显示是否达标（✅/❌）
 * - 实时更新（新增记录后自动刷新）
 *
 * 完成时间：2026-06-25
 * 版本：1.0.0
 */

import React, { useEffect, useState, useCallback } from 'react';
import { Card, CardBody, ProgressBar } from '../common';
import { useTimeStore } from '../../store';
import { calculateDailyStats, getTodayEntries, getAnalysisUsageStatus } from '../../lib/queries';
import { getDailyTarget } from '../../lib/goalEngine';
import { format } from 'date-fns';
import { formatDuration, getFitnessDisplay } from '../../lib/utils';
import type { DailyStats } from '../../types';
import { TimeEntryList } from './TimeEntryList';

// ========== 分类配置 ==========

const today = format(new Date(), 'yyyy-MM-dd');

interface CategoryConfig {
  id: keyof DailyStats['breakdown'];
  label: string;
  icon: string;
  color: string;
  target?: number; // 目标值（分钟或次数），undefined 表示无固定目标
  unit: 'minutes' | 'count'; // 单位
}

const CATEGORIES: CategoryConfig[] = [
  {
    id: 'job',
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
    target: 5,  // 每天完成5次
    unit: 'count',
  },
  {
    id: 'worldcup_watch',
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
    target: 3,  // 每天观赛3次
    unit: 'count',
  },
  {
    id: 'sleep',
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
    target: 1,  // 每天睡眠1次
    unit: 'count',
  },
  {
    id: 'fitness',
    label: '健身',
    icon: '🏋️',
    color: 'bg-orange-500',
    target: getDailyTarget(today, 'fitness'),
    unit: 'count',
  },
];

// ========== 组件 ==========

export const TodaySummary: React.FC = () => {
  const { refreshEntries } = useTimeStore();
  const [stats, setStats] = useState<DailyStats>(() => calculateDailyStats());
  const [entries, setEntries] = useState(() => getTodayEntries());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState<ReturnType<typeof getAnalysisUsageStatus>>(
    () => getAnalysisUsageStatus()
  );

  // 刷新数据
  const refreshData = useCallback(() => {
    refreshEntries();
    setStats(calculateDailyStats());
    setEntries(getTodayEntries());
    setAnalysisStatus(getAnalysisUsageStatus());
  }, [refreshEntries]);

  // 定时刷新（每5秒）
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, 5000);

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

  // 计算总时长
  const totalDuration = Object.values(stats.breakdown).reduce(
    (sum: number, val: number) => sum + val,
    0
  );

  return (
    <div className="space-y-4">
      {/* 标题和刷新按钮 */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">今日数据</h2>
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

      {/* 今日记录列表 */}
      <TimeEntryList entries={entries} title="今日记录" />

      {/* 今日总览卡片 */}
      <Card className="animate-fade-in">
        <CardBody>
          <div className="grid grid-cols-2 gap-4">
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
          </div>
        </CardBody>
      </Card>

      {/* 比赛分析时间额度提示 */}
      {analysisStatus.limit > 0 && (
        <Card
          className={`animate-fade-in border-l-4 ${
            analysisStatus.level === 'exceeded'
              ? 'border-red-500 bg-red-50'
              : analysisStatus.level === 'low'
                ? 'border-orange-500 bg-orange-50'
                : analysisStatus.level === 'moderate'
                  ? 'border-yellow-500 bg-yellow-50'
                  : 'border-green-500 bg-green-50'
          }`}
        >
          <CardBody className="py-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="text-2xl">📊</span>
                  <span className="font-medium text-gray-900">分析时间额度</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`text-sm font-semibold ${
                      analysisStatus.level === 'exceeded'
                        ? 'text-red-600'
                        : analysisStatus.level === 'low'
                          ? 'text-orange-600'
                          : analysisStatus.level === 'moderate'
                            ? 'text-yellow-600'
                            : 'text-green-600'
                    }`}
                  >
                    {analysisStatus.level === 'exceeded'
                      ? '额度已用完'
                      : `今日额度还剩 ${formatDuration(analysisStatus.remaining)}`}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-600">
                  <span>
                    已用 {formatDuration(analysisStatus.used)} / 上限{' '}
                    {formatDuration(analysisStatus.limit)}
                  </span>
                  <span
                    className={`
                    ${analysisStatus.level === 'exceeded' ? 'text-red-600 font-semibold' : ''}
                  `}
                  >
                    {Math.round(analysisStatus.percentage)}%
                  </span>
                </div>
                <ProgressBar
                  value={analysisStatus.percentage}
                  variant={
                    analysisStatus.level === 'exceeded'
                      ? 'danger'
                      : analysisStatus.level === 'low'
                        ? 'warning'
                        : analysisStatus.level === 'moderate'
                          ? 'warning'
                          : 'success'
                  }
                  size="sm"
                  className="w-full"
                />
              </div>

              {analysisStatus.level === 'exceeded' && (
                <p className="text-xs text-red-600 mt-2">⚠️ 今日分析时间已达上限，建议明日继续</p>
              )}
            </div>
          </CardBody>
        </Card>
      )}

      {/* 各分类详情 - 响应式网格 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {CATEGORIES.map((category) => {
          const duration = stats.breakdown[category.id];
          const count = stats.counts[category.id];
          const displayValue = category.unit === 'count' ? count : duration;
          const hasTarget = category.target !== undefined && category.target > 0;
          const targetValue = category.target || 0;
          // 时长类目标限制100%（避免超过上限），次数类目标允许超过100%（显示超额完成）
          const rawProgress = (displayValue / targetValue) * 100;
          // 强制限制进度条在 0-100% 之间
          const progress = Math.min(Math.max(rawProgress, 0), 100);
          const isGoalMet = hasTarget && displayValue >= targetValue;
          const hasData = displayValue > 0;

          // 跳过无目标且无数据的分类
          if (!hasTarget && !hasData) {
            return (
              <Card key={category.id} className="animate-slide-up opacity-50">
                <CardBody className="py-4">
                  <div className="text-center py-4">
                    <p className="text-gray-400 text-sm">
                      {category.icon} {category.label}
                    </p>
                    <p className="text-xs text-gray-300 mt-1">暂无记录</p>
                  </div>
                </CardBody>
              </Card>
            );
          }

          return (
            <Card
              key={category.id}
              className="animate-slide-up hover:shadow-lg transition-shadow duration-200"
            >
              <CardBody className="py-4">
                <div className="space-y-3">
                  {/* 分类标题和数值 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{category.icon}</span>
                      <span className="font-medium text-gray-900">{category.label}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-gray-900">
                        {category.unit === 'count'
                          ? `${displayValue}次`
                          : formatDuration(displayValue)}
                      </span>
                      {hasTarget && (
                        <span
                          className={`
                            text-base
                            ${isGoalMet ? 'text-green-600' : 'text-gray-400'}
                          `}
                          role="img"
                          aria-label={isGoalMet ? '已达标' : '未达标'}
                        >
                          {isGoalMet ? '✅' : '❌'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 进度条（仅显示有目标的分类） */}
                  {hasTarget && (
                    <div className="space-y-1">
                      {category.unit === 'count' ? (
                        // 次数类：显示目标 X 次和达标状态
                        <div className="flex justify-between text-xs">
                          <span>目标: {targetValue}次</span>
                          <span className={getFitnessDisplay(displayValue, targetValue).color}>
                            {getFitnessDisplay(displayValue, targetValue).icon}{' '}
                            {getFitnessDisplay(displayValue, targetValue).message}
                          </span>
                        </div>
                      ) : (
                        // 时长类：显示百分比
                        <div className="flex justify-between text-xs text-gray-600">
                          <span>目标: {formatDuration(targetValue)}</span>
                          <span className={isGoalMet ? 'text-green-600 font-semibold' : ''}>
                            {Math.round(progress)}%
                          </span>
                        </div>
                      )}
                      <ProgressBar
                        value={
                          category.unit === 'count' && displayValue > targetValue ? 100 : progress
                        }
                        variant={isGoalMet ? 'success' : 'primary'}
                        size="sm"
                        className="w-full"
                      />
                    </div>
                  )}

                  {/* 无目标分类的提示 */}
                  {!hasTarget && hasData && (
                    <div className="text-xs text-gray-500 italic">暂无目标</div>
                  )}
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* 无数据的提示 */}
      {entries.length === 0 && (
        <Card className="animate-fade-in">
          <CardBody>
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg mb-2">今天还没有任何记录</p>
              <p className="text-sm text-gray-400">开始记录你的时间，追踪每一天的成长</p>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
