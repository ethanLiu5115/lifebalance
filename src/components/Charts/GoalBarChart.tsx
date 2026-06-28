/**
 * LifeBalance - 目标完成柱状图
 *
 * 功能：
 * - 显示 5 个分类的本周实际 vs 目标对比
 * - 使用颜色区分达标状态（绿色=达标，红色=未达标）
 * - 响应式设计
 *
 * 完成时间：2026-06-28
 * 版本：1.0.0
 */

import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

// ========== 类型定义 ==========

export interface CategoryGoal {
  id: string;
  label: string;
  actual: number;
  target: number;
  unit: string;
}

export interface GoalBarChartProps {
  data: CategoryGoal[];
  title?: string;
  height?: number;
}

// ========== 自定义 Tooltip ==========

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    name: string;
    color: string;
  }>;
  label?: string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border border-gray-200 rounded-lg shadow-lg">
        <p className="font-semibold text-gray-900 mb-2">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }} className="text-sm">
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

// ========== 组件实现 ==========

export const GoalBarChart: React.FC<GoalBarChartProps> = ({
  data,
  title = '本周目标完成情况',
  height = 400,
}) => {
  const chartData = data.map((item) => ({
    category: item.label,
    actual: item.actual,
    target: item.target,
    isMet: item.target > 0 ? item.actual >= item.target : false,
  }));

  const getActualColor = (isMet: boolean, hasTarget: boolean) =>
    !hasTarget ? '#9CA3AF' : isMet ? '#10B981' : '#EF4444';
  const targetColor = '#3B82F6';

  const mainUnit = data[0]?.unit || '分钟';
  const yAxisLabel = mainUnit === '次' ? '次数' : '时长（分钟）';

  return (
    <div className="w-full">
      {title && <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">{title}</h3>}

      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 14 }}
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
          />
          <YAxis
            tick={{ fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: '#E5E7EB' }}
            label={{
              value: yAxisLabel,
              angle: -90,
              position: 'insideLeft',
              style: { fontSize: 12 },
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 14 }} iconType="square" />

          <Bar dataKey="actual" name="实际" radius={[4, 4, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-actual-${index}`}
                fill={getActualColor(entry.isMet, entry.target > 0)}
              />
            ))}
          </Bar>

          <Bar
            dataKey="target"
            name="目标"
            fill={targetColor}
            radius={[4, 4, 0, 0]}
            opacity={0.6}
          />
        </BarChart>
      </ResponsiveContainer>

      <div className="flex items-center justify-center space-x-6 mt-4 text-sm text-gray-600">
        <div className="flex items-center">
          <div className="w-4 h-4 bg-green-500 rounded mr-2"></div>
          <span>超过目标</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-red-500 rounded mr-2"></div>
          <span>未达标</span>
        </div>
        <div className="flex items-center">
          <div className="w-4 h-4 bg-blue-500 opacity-60 rounded mr-2"></div>
          <span>目标</span>
        </div>
      </div>
    </div>
  );
};

export default GoalBarChart;
