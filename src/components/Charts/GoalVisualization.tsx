/**
 * LifeBalance - 目标完成情况可视化页面
 *
 * 功能：
 * - 显示本周7天达标打卡视图
 * - 4个分类（求职、睡眠、健身、分析）
 * - 每天显示达标状态（✅/❌/⬜）
 * - 响应式设计
 *
 * 完成时间：2026-06-28
 * 版本：2.0.0
 */

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Card, CardBody } from '../common/Card';
import { useTimeStore } from '../../store';
import { getDailyGoalStatus } from '../../lib/goalEngine';
import { format, startOfWeek, addDays, parseISO } from 'date-fns';
import type { DailyGoalStatus } from '../../lib/goalEngine';

// ========== 类型定义 ==========

interface DayStatus {
  date: string;
  dayLabel: string; // 一、二、三...
  statuses: DailyGoalStatus[];
}

interface WeekCheckinData {
  categories: Array<{
    id: string;
    label: string;
    category: DailyGoalStatus['category'];
  }>;
  days: DayStatus[];
}

// ========== 辅助函数 ==========

/**
 * 格式化日期范围
 */
function formatDateRange(startDate: string, endDate: string): string {
  const start = parseISO(startDate);
  const end = parseISO(endDate);
  return `${format(start, 'M月d日')} - ${format(end, 'M月d日')}`;
}

/**
 * 获取状态图标
 */
function getStatusIcon(isMet: boolean, hasData: boolean): string {
  if (!hasData) return '⬜';
  return isMet ? '✅' : '❌';
}

/**
 * 获取状态说明
 */
function getStatusText(isMet: boolean, hasData: boolean): string {
  if (!hasData) return '无数据';
  return isMet ? '达标' : '未达标';
}

// ========== 组件实现 ==========

export const GoalVisualization: React.FC = () => {
  const { refreshEntries } = useTimeStore();
  const [weekCheckinData, setWeekCheckinData] = useState<WeekCheckinData | null>(null);

  // 计算本周打卡数据
  const calculateWeekCheckinData = useCallback((): WeekCheckinData => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // 周一为起始

    const days: DayStatus[] = [];
    for (let i = 0; i < 7; i++) {
      const date = addDays(weekStart, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const dayLabel = format(date, 'EEE'); // 一、二、三...

      const statuses = getDailyGoalStatus(dateStr);
      days.push({ date: dateStr, dayLabel, statuses });
    }

    // 只显示有目标的分类（求职、睡眠、健身）
    const categories = [
      { id: 'job', label: '求职', category: 'job' as const },
      { id: 'sleep', label: '睡眠', category: 'sleep' as const },
      { id: 'fitness', label: '健身', category: 'fitness' as const },
    ];

    return { categories, days };
  }, []);

  // 刷新数据
  const refreshData = useCallback(() => {
    refreshEntries();
    // 重新计算本周打卡数据
    const weekData = calculateWeekCheckinData();
    setWeekCheckinData(weekData);
  }, [refreshEntries, calculateWeekCheckinData]);

  // 初始加载
  useEffect(() => {
    setWeekCheckinData(calculateWeekCheckinData());
  }, [calculateWeekCheckinData]);

  // 定时刷新（每10秒）
  useEffect(() => {
    const interval = setInterval(() => {
      refreshData();
    }, 10000);

    return () => clearInterval(interval);
  }, [refreshData]);

  // 监听 storage 变化
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('lifebalance_')) {
        refreshData();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [refreshData]);

  // 计算统计信息
  const stats = useMemo(() => {
    if (!weekCheckinData) return null;

    const totalDays = weekCheckinData.days.length;
    const metCounts: Record<string, number> = {};
    const hasDataCounts: Record<string, number> = {};

    weekCheckinData.categories.forEach((cat) => {
      metCounts[cat.id] = 0;
      hasDataCounts[cat.id] = 0;
    });

    weekCheckinData.days.forEach((day) => {
      day.statuses.forEach((status) => {
        const cat = weekCheckinData.categories.find((c) => c.category === status.category);
        if (cat) {
          if (status.actual > 0 || status.target > 0) {
            hasDataCounts[cat.id]++;
            if (status.isMet) metCounts[cat.id]++;
          }
        }
      });
    });

    const rates: Record<string, number> = {};
    weekCheckinData.categories.forEach((cat) => {
      rates[cat.id] =
        hasDataCounts[cat.id] > 0
          ? Math.round((metCounts[cat.id] / hasDataCounts[cat.id]) * 100)
          : 0;
    });

    return { totalDays, metCounts, hasDataCounts, rates };
  }, [weekCheckinData]);

  if (!weekCheckinData || !stats) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 标题和刷新按钮 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">📊 本周目标打卡</h2>
          <p className="text-sm text-gray-600 mt-1">
            {formatDateRange(weekCheckinData.days[0].date, weekCheckinData.days[6].date)}
          </p>
        </div>
        <button
          onClick={refreshData}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
        >
          🔄 刷新
        </button>
      </div>

      {/* 达标率概览 */}
      <Card className="animate-fade-in">
        <CardBody>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {weekCheckinData.categories.map((cat) => (
              <div key={cat.id}>
                <p className="text-sm text-gray-600 mb-1">{cat.label}达标率</p>
                <p
                  className={`text-2xl font-bold ${
                    stats.rates[cat.id] >= 70
                      ? 'text-green-600'
                      : stats.rates[cat.id] >= 40
                        ? 'text-yellow-600'
                        : 'text-red-600'
                  }`}
                >
                  {stats.rates[cat.id]}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {stats.metCounts[cat.id]} / {stats.hasDataCounts[cat.id]} 天
                </p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* 7天打卡表格 */}
      <Card className="animate-fade-in overflow-x-auto">
        <CardBody>
          <div className="min-w-[500px]">
            {/* 表头：周几 */}
            <div className="grid grid-cols-5 gap-2 mb-4">
              <div className="text-center text-sm font-semibold text-gray-700">分类</div>
              {weekCheckinData.days.map((day) => (
                <div key={day.date} className="text-center text-sm font-semibold text-gray-700">
                  {day.dayLabel}
                  <div className="text-xs text-gray-500 font-normal">{day.date.slice(5)}</div>
                </div>
              ))}
            </div>

            {/* 表格内容 */}
            <div className="space-y-3">
              {weekCheckinData.categories.map((cat) => (
                <div key={cat.id} className="grid grid-cols-5 gap-2 items-center">
                  {/* 分类标签 */}
                  <div className="text-sm font-medium text-gray-800 py-2">{cat.label}</div>

                  {/* 每天的状态 */}
                  {weekCheckinData.days.map((day) => {
                    const status = day.statuses.find((s) => s.category === cat.category);
                    const hasData = status ? status.actual > 0 || status.target > 0 : false;
                    const isMet = status?.isMet ?? false;
                    const icon = getStatusIcon(isMet, hasData);
                    const text = getStatusText(isMet, hasData);
                    const bgColor = hasData
                      ? isMet
                        ? 'bg-green-50 border-green-200'
                        : 'bg-red-50 border-red-200'
                      : 'bg-gray-50 border-gray-200';

                    return (
                      <div
                        key={`${cat.id}-${day.date}`}
                        className={`flex flex-col items-center justify-center py-3 px-2 rounded-lg border ${bgColor} transition-colors cursor-help`}
                        title={`${day.date} ${cat.label}\n实际: ${status?.actual ?? 0} / 目标: ${status?.target ?? 0}\n${text}`}
                      >
                        <span className="text-xl">{icon}</span>
                        <span className="text-xs text-gray-600 mt-1">{text}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* 图例 */}
            <div className="flex items-center justify-center space-x-6 mt-6 pt-4 border-t border-gray-200">
              <div className="flex items-center text-sm text-gray-600">
                <span className="text-lg mr-2">✅</span>
                <span>达标</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="text-lg mr-2">❌</span>
                <span>未达标</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <span className="text-lg mr-2">⬜</span>
                <span>无数据</span>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* 本周数据总览 */}
      <Card className="animate-fade-in">
        <CardBody>
          <h3 className="font-semibold text-gray-900 mb-3">本周数据总览</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{weekCheckinData.days.length} 天</p>
              <p className="text-xs text-gray-600 mt-1">本周追踪</p>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {Object.values(stats.metCounts).reduce((a, b) => a + b, 0)} 次
              </p>
              <p className="text-xs text-gray-600 mt-1">达标总数</p>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <p className="text-2xl font-bold text-purple-600">
                {Math.round(
                  Object.values(stats.rates).reduce((a, b) => a + b, 0) /
                    weekCheckinData.categories.length
                )}
                %
              </p>
              <p className="text-xs text-gray-600 mt-1">平均达标率</p>
            </div>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default GoalVisualization;
