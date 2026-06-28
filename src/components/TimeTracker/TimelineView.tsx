/**
 * LifeBalance - 时间轴视图
 *
 * 功能：
 * - 以时间轴形式展示今天的记录
 * - 不同分类用不同颜色标识
 * - 显示开始-结束时间和时长
 * - 支持删除记录
 */

import React, { useState } from 'react';
import { Card, CardBody, Button } from '../common';
import { Modal } from '../common/Modal';
import { useTimeStore } from '../../store';
import { format, parseISO } from 'date-fns';
import type { TimeCategory } from '../../types';

// ========== 分类配置 ==========

const CATEGORY_CONFIG: Record<TimeCategory, { label: string; color: string; bgColor: string }> = {
  job: {
    label: '求职',
    color: 'bg-blue-500',
    bgColor: 'bg-blue-50 border-blue-200',
  },
  worldcup_watch: {
    label: '观赛',
    color: 'bg-green-500',
    bgColor: 'bg-green-50 border-green-200',
  },
  worldcup_analysis: {
    label: '分析',
    color: 'bg-emerald-500',
    bgColor: 'bg-emerald-50 border-emerald-200',
  },
  sleep: {
    label: '睡眠',
    color: 'bg-purple-500',
    bgColor: 'bg-purple-50 border-purple-200',
  },
  fitness: {
    label: '健身',
    color: 'bg-orange-500',
    bgColor: 'bg-orange-50 border-orange-200',
  },
};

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

/**
 * 格式化时间段
 */
function formatTimeRange(startTime: string, endTime: string): string {
  const start = parseISO(startTime);
  const end = parseISO(endTime);
  return `${format(start, 'HH:mm')} - ${format(end, 'HH:mm')}`;
}

// ========== 组件 ==========

interface TimelineViewProps {
  /** 是否只显示今天的记录（默认 true） */
  showTodayOnly?: boolean;
}

export const TimelineView: React.FC<TimelineViewProps> = ({ showTodayOnly = true }) => {
  const { entries, deleteEntry, refreshEntries } = useTimeStore();
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);

  // 获取要显示的记录
  const displayEntries = showTodayOnly
    ? entries.filter((entry) => {
        const entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd');
        const today = format(new Date(), 'yyyy-MM-dd');
        return entryDate === today;
      })
    : entries;

  // 按开始时间倒序排序（最新的在前）
  const sortedEntries = [...displayEntries].sort((a, b) => {
    const dateA = parseISO(a.startTime).getTime();
    const dateB = parseISO(b.startTime).getTime();
    return dateB - dateA;
  });

  // 处理删除
  const handleDeleteClick = (id: string) => {
    setEntryToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (entryToDelete) {
      deleteEntry(entryToDelete);
      setTimeout(() => {
        refreshEntries();
      }, 100);
    }
    setDeleteModalOpen(false);
    setEntryToDelete(null);
  };

  const handleCancelDelete = () => {
    setDeleteModalOpen(false);
    setEntryToDelete(null);
  };

  if (sortedEntries.length === 0) {
    return (
      <Card>
        <CardBody>
          <div className="text-center py-8">
            <p className="text-gray-500">今天还没有记录</p>
            <p className="text-sm text-gray-400 mt-1">点击"开始"按钮开始计时</p>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {sortedEntries.map((entry) => {
          const config = CATEGORY_CONFIG[entry.category];

          return (
            <Card
              key={entry.id}
              className={`border-l-4 ${config.bgColor} hover:shadow-md transition-shadow`}
            >
              <CardBody className="py-3">
                <div className="flex items-start justify-between">
                  {/* 左侧：时间轴内容 */}
                  <div className="flex-1">
                    {/* 分类标签和时间 */}
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`inline-block w-3 h-3 rounded-full ${config.color}`} />
                      <span className="font-medium text-gray-900">{config.label}</span>
                      <span className="text-sm text-gray-500">
                        {formatTimeRange(entry.startTime, entry.endTime)}
                      </span>
                      <span className="text-sm font-semibold text-gray-700">
                        {formatDuration(entry.duration)}
                      </span>
                    </div>

                    {/* 备注 */}
                    {entry.note && <p className="text-sm text-gray-600 ml-5">{entry.note}</p>}

                    {/* 健身模式标签 */}
                    {entry.category === 'fitness' && entry.fitnessMode && (
                      <p className="text-xs text-gray-500 ml-5 mt-1">
                        {entry.fitnessMode === 'strength' ? '💪 力量训练' : '🏃 有氧运动'}
                      </p>
                    )}
                  </div>

                  {/* 右侧：删除按钮 */}
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDeleteClick(entry.id)}
                    className="ml-2 flex items-center space-x-1"
                    aria-label={`删除${config.label}记录`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                      />
                    </svg>
                    <span>删除</span>
                  </Button>
                </div>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* 删除确认对话框 */}
      <Modal isOpen={deleteModalOpen} onClose={handleCancelDelete} title="确认删除" size="sm">
        <div className="space-y-4">
          <p className="text-gray-700">确定要删除这条时间记录吗？此操作无法撤销。</p>
          <div className="flex justify-end space-x-3">
            <Button variant="secondary" onClick={handleCancelDelete}>
              取消
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              删除
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
