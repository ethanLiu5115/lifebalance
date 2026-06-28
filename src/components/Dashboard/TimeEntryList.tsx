/**
 * LifeBalance - 时间记录列表
 *
 * 功能：
 * - 显示时间记录列表（时间轴形式）
 * - 按开始时间倒序（最新的在上）
 * - 显示：分类、时间范围、时长、备注
 *
 * 创建时间：2026-06-28
 * 版本：1.0.0
 */

import React from 'react';
import { Card, CardBody } from '../common';
import { format, parseISO } from 'date-fns';
import { formatDuration } from '../../lib/utils';
import type { TimeEntry, TimeCategory } from '../../types';

// ========== 分类配置 ==========

interface CategoryConfig {
  label: string;
  icon: string;
  color: string;
}

const CATEGORY_MAP: Record<TimeCategory, CategoryConfig> = {
  job: {
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
  },
  worldcup_watch: {
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
  },
  worldcup_analysis: {
    label: '分析',
    icon: '📊',
    color: 'bg-emerald-500',
  },
  sleep: {
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
  },
  fitness: {
    label: '健身',
    icon: '🏋️',
    color: 'bg-orange-500',
  },
};

// ========== 辅助函数 ==========

/**
 * 格式化时间范围为可读文本
 * @param startTime - 开始时间（ISO 8601）
 * @param endTime - 结束时间（ISO 8601）
 * @returns "HH:mm - HH:mm"
 */
function formatTimeRange(startTime: string, endTime: string): string {
  const start = parseISO(startTime);
  const end = parseISO(endTime);
  return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`;
}

/**
 * 根据分类获取边框颜色
 */
function getBorderColor(category: TimeCategory): string {
  const colorMap: Record<TimeCategory, string> = {
    job: '#3b82f6', // blue-500
    worldcup_watch: '#22c55e', // green-500
    worldcup_analysis: '#10b981', // emerald-500
    sleep: '#a855f7', // purple-500
    fitness: '#f97316', // orange-500
  };

  return colorMap[category] || '#6b7280';
}

// ========== 组件 ==========

interface TimeEntryListProps {
  entries: TimeEntry[];
  title?: string;
}

export const TimeEntryList: React.FC<TimeEntryListProps> = ({ entries, title = '今日记录' }) => {
  // 按开始时间倒序（最新的在上）
  const sortedEntries = [...entries].sort((a, b) => {
    return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
  });

  if (sortedEntries.length === 0) {
    return null;
  }

  return (
    <Card className="animate-fade-in">
      <CardBody>
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <span>📝</span>
          <span>{title}</span>
          <span className="text-sm text-gray-500 font-normal">({sortedEntries.length}条)</span>
        </h3>

        <div className="space-y-3">
          {sortedEntries.map((entry) => {
            const categoryConfig = CATEGORY_MAP[entry.category];
            const timeRange = formatTimeRange(entry.startTime, entry.endTime);
            const borderColor = getBorderColor(entry.category);

            return (
              <div
                key={entry.id}
                className="
                  flex items-start space-x-3
                  p-3 rounded-lg
                  bg-gray-50 hover:bg-gray-100
                  transition-colors duration-200
                  border-l-4
                "
                style={{ borderLeftColor: borderColor }}
              >
                {/* 分类图标 */}
                <div className="flex-shrink-0 text-2xl">{categoryConfig.icon}</div>

                {/* 内容区域 */}
                <div className="flex-1 min-w-0">
                  {/* 第一行：分类名称 + 时长 */}
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-gray-900">{categoryConfig.label}</span>
                      <span className="text-xs text-gray-500">{timeRange}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">
                      {formatDuration(entry.duration)}
                    </span>
                  </div>

                  {/* 第二行：备注（如果有） */}
                  {entry.note && <div className="text-sm text-gray-600 mt-1">{entry.note}</div>}
                </div>
              </div>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
};
