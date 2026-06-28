/**
 * LifeBalance - 工具函数
 */

import { format, parseISO, differenceInMinutes } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';

// ========== 健身显示辅助函数 ==========

/**
 * 健身进度显示配置
 */
export interface FitnessDisplay {
  status: 'excellent' | 'completed' | 'partial' | 'incomplete';
  message: string;
  icon: string;
  color: string;
}

/**
 * 获取健身进度显示
 *
 * 显示规则：
 * - actual >= target * 3: 超级棒 / 超额 many 次（🌟）
 * - actual >= target * 2: 超额完成 / 表现非常好（🎉）
 * - actual >= target: 已完成（✅）
 * - actual > 0: 继续加油（💪）
 * - actual = 0: 未完成（❌）
 */
export function getFitnessDisplay(actual: number, target: number): FitnessDisplay {
  if (actual >= target * 3) {
    return {
      status: 'excellent',
      message: `超额完成 ${actual} 次！超级棒！`,
      icon: '🌟',
      color: 'text-yellow-600',
    };
  }

  if (actual >= target * 2) {
    return {
      status: 'excellent',
      message: `超额完成 ${actual} 次！表现非常好！`,
      icon: '🎉',
      color: 'text-orange-600',
    };
  }

  if (actual >= target) {
    return {
      status: 'completed',
      message: '✅ 已完成',
      icon: '✅',
      color: 'text-green-600',
    };
  }

  if (actual > 0) {
    return {
      status: 'partial',
      message: `${actual}/${target} 次，继续加油`,
      icon: '💪',
      color: 'text-blue-600',
    };
  }

  return {
    status: 'incomplete',
    message: `${actual}/${target} 次，未完成`,
    icon: '❌',
    color: 'text-gray-600',
  };
}

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return uuidv4();
}

/**
 * 格式化时长为可读文本
 *
 * @param minutes - 分钟数
 * @returns "X小时Y分钟" 或 "Y分钟"
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0) {
    return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`;
  }
  return `${mins}分钟`;
}

/**
 * 计算时间差（分钟）
 */
export function calculateDuration(startTime: string, endTime: string): number {
  const start = parseISO(startTime);
  const end = parseISO(endTime);
  return differenceInMinutes(end, start);
}

/**
 * 获取今日起始时间
 */
export function getTodayStart(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

/**
 * 获取今日结束时间
 */
export function getTodayEnd(): Date {
  return new Date();
}
