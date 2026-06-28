/**
 * LifeBalance - 时间追踪器 UI
 *
 * 功能：
 * - 显示 5 个分类卡片（求职、观赛、分析、睡眠、健身）
 * - 每个卡片显示今日累计时长
 * - 快速录入入口
 */

import React, { useEffect, useState } from 'react';
import { Card, CardBody, Button } from '../common';
import { useTimeStore } from '../../store';
import { calculateDailyStats } from '../../lib/queries';
import { getDailyTarget, getWorldcupAnalysisDailyTarget } from '../../lib/goalEngine';
import { format } from 'date-fns';
import { QuickLogModal } from './QuickLogModal';
import type { TimeCategory } from '../../types';

// ========== 分类配置 ==========

const today = format(new Date(), 'yyyy-MM-dd');

const CATEGORIES = [
  {
    id: 'job' as TimeCategory,
    label: '求职',
    icon: '💼',
    color: 'bg-blue-500',
    textColor: 'text-blue-600',
    lightBg: 'bg-blue-50',
    target: getDailyTarget(today, 'job'), // 从配置动态读取
  },
  {
    id: 'worldcup_watch' as TimeCategory,
    label: '观赛',
    icon: '⚽',
    color: 'bg-green-500',
    textColor: 'text-green-600',
    lightBg: 'bg-green-50',
    target: 0, // 无目标
  },
  {
    id: 'worldcup_analysis' as TimeCategory,
    label: '分析',
    icon: '📊',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-600',
    lightBg: 'bg-emerald-50',
    target: getWorldcupAnalysisDailyTarget(today), // 从配置动态读取
  },
  {
    id: 'sleep' as TimeCategory,
    label: '睡眠',
    icon: '💤',
    color: 'bg-purple-500',
    textColor: 'text-purple-600',
    lightBg: 'bg-purple-50',
    target: getDailyTarget(today, 'sleep'), // 从配置动态读取
  },
  {
    id: 'fitness' as TimeCategory,
    label: '健身',
    icon: '🏋️',
    color: 'bg-orange-500',
    textColor: 'text-orange-600',
    lightBg: 'bg-orange-50',
    target: 30, // 30分钟软目标（时长类，非次数目标）
  },
];

// ========== 辅助函数 ==========

/**
 * 格式化时长为可读文本
 */
function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`;
  }
  return `${mins}分钟`;
}

// ========== 组件 ==========

export const TimeTracker: React.FC = () => {
  const { refreshEntries } = useTimeStore();
  const [stats, setStats] = useState(calculateDailyStats());
  const [selectedCategory, setSelectedCategory] = useState<TimeCategory | null>(null);
  const [showQuickLog, setShowQuickLog] = useState(false);

  // 刷新数据
  useEffect(() => {
    refreshEntries();
    setStats(calculateDailyStats());
  }, [refreshEntries]);

  // 处理录入
  const handleQuickLog = (category: TimeCategory) => {
    setSelectedCategory(category);
    setShowQuickLog(true);
  };

  // 处理录入完成
  const handleQuickLogComplete = () => {
    setShowQuickLog(false);
    setSelectedCategory(null);
    refreshEntries();
    setStats(calculateDailyStats());
  };

  return (
    <div className="space-y-4">
      {/* 分类卡片网格 */}
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map((category) => {
          const categoryStats = stats.breakdown[category.id];
          const progress = category.target > 0 ? (categoryStats / category.target) * 100 : 0;

          return (
            <Card key={category.id} className="hover:shadow-lg transition-shadow">
              <CardBody>
                <div className="space-y-3">
                  {/* 分类标题和图标 */}
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{category.icon}</span>
                    <span className="font-medium text-gray-900">{category.label}</span>
                  </div>

                  {/* 今日累计时长 */}
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatDuration(categoryStats)}
                    </p>
                    {category.target > 0 && (
                      <p className="text-xs text-gray-500 mt-1">
                        目标: {formatDuration(category.target)}
                      </p>
                    )}
                  </div>

                  {/* 进度条（仅显示有目标的分类） */}
                  {category.target > 0 && (
                    <div className="w-full">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>完成度</span>
                        <span>{Math.round(progress)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`${category.color} h-2 rounded-full transition-all duration-300`}
                          style={{ width: `${Math.min(100, progress)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* 操作按钮 */}
                  <div className="flex space-x-2">
                    <Button
                      variant="primary"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleQuickLog(category.id)}
                    >
                      录入
                    </Button>
                  </div>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* 快速录入 Modal */}
      {selectedCategory && (
        <QuickLogModal
          isOpen={showQuickLog}
          onClose={() => setShowQuickLog(false)}
          onComplete={handleQuickLogComplete}
          category={selectedCategory}
        />
      )}
    </div>
  );
};
