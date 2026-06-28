/**
 * LifeBalance - 快速录入 Modal
 *
 * 功能：
 * - 点击分类卡片 → 弹出 Modal
 * - 用户输入日期、开始时间、结束时间、备注
 * - 保存到 LocalStorage
 */

import React, { useState, useEffect } from 'react';
import { Modal, Button } from '../common';
import { useTimeStore } from '../../store';
import { format, parseISO, differenceInMinutes } from 'date-fns';
import type { TimeCategory, FitnessMode } from '../../types';

interface QuickLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  category: TimeCategory;
}

export const QuickLogModal: React.FC<QuickLogModalProps> = ({
  isOpen,
  onClose,
  onComplete,
  category,
}) => {
  const { addManualEntry } = useTimeStore();

  // 表单状态
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [duration, setDuration] = useState(60); // 分钟
  const [note, setNote] = useState('');
  const [fitnessMode, setFitnessMode] = useState<FitnessMode>('strength');
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 计算时长
  useEffect(() => {
    if (date && startTime && endTime) {
      try {
        const start = parseISO(`${date}T${startTime}:00`);
        const end = parseISO(`${date}T${endTime}:00`);
        const diff = differenceInMinutes(end, start);

        if (diff < 0) {
          setErrors({ endTime: '结束时间必须晚于开始时间' });
          setDuration(0);
        } else {
          setErrors((prev) => ({ ...prev, endTime: '' }));
          setDuration(diff);
        }
      } catch {
        // 忽略解析错误
      }
    }
  }, [date, startTime, endTime]);

  // 重置表单
  useEffect(() => {
    if (isOpen) {
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setStartTime('09:00');
      setEndTime('10:00');
      setDuration(60);
      setNote('');
      setFitnessMode('strength');
      setErrors({});
    }
  }, [isOpen]);

  // 处理提交
  const handleSubmit = () => {
    // 验证
    const newErrors: Record<string, string> = {};

    if (!date) {
      newErrors.date = '请选择日期';
    }

    if (!startTime) {
      newErrors.startTime = '请选择开始时间';
    }

    if (!endTime) {
      newErrors.endTime = '请选择结束时间';
    }

    // 检查时间错误（结束时间早于开始时间）
    if (errors.endTime) {
      newErrors.endTime = errors.endTime;
    }

    if (duration < 1) {
      newErrors.duration = '时长必须大于0分钟';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // 构建时间记录
    const startDateTime = `${date}T${startTime}:00`;
    const endDateTime = `${date}T${endTime}:00`;

    const entryData = {
      category,
      startTime: startDateTime,
      endTime: endDateTime,
      duration,
      note: note || undefined,
      ...(category === 'fitness' ? { fitnessMode } : {}),
    };

    // 保存
    const result = addManualEntry(entryData);

    if (result) {
      onComplete();
    } else {
      setErrors({ submit: '保存失败，请重试' });
    }
  };

  // 分类名称映射
  const categoryNames: Record<TimeCategory, string> = {
    job: '求职',
    worldcup_watch: '观赛',
    worldcup_analysis: '分析',
    sleep: '睡眠',
    fitness: '健身',
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`录入 - ${categoryNames[category]}`} size="sm">
      <div className="space-y-4">
        {/* 日期选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">日期</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            max={format(new Date(), 'yyyy-MM-dd')}
          />
          {errors.date && <p className="mt-1 text-sm text-red-600">{errors.date}</p>}
        </div>

        {/* 时间范围 */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">开始时间</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.startTime && <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">结束时间</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {errors.endTime && <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>}
          </div>
        </div>

        {/* 时长显示 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">时长（分钟）</label>
          <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
            <span className="text-lg font-semibold text-gray-900">{duration}</span>
            <span className="text-gray-600 ml-1">分钟</span>
          </div>
          {errors.duration && <p className="mt-1 text-sm text-red-600">{errors.duration}</p>}
        </div>

        {/* 健身模式选择（仅健身分类显示） */}
        {category === 'fitness' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">健身模式</label>
            <div className="flex space-x-2">
              <Button
                variant={fitnessMode === 'strength' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setFitnessMode('strength')}
                className="flex-1"
              >
                💪 力量训练
              </Button>
              <Button
                variant={fitnessMode === 'cardio' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setFitnessMode('cardio')}
                className="flex-1"
              >
                🏃 有氧运动
              </Button>
            </div>
          </div>
        )}

        {/* 备注 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">备注（可选）</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="添加备注..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
        </div>

        {/* 提交错误 */}
        {errors.submit && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">{errors.submit}</p>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex space-x-2 pt-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            取消
          </Button>
          <Button variant="primary" onClick={handleSubmit} className="flex-1">
            保存
          </Button>
        </div>
      </div>
    </Modal>
  );
};
