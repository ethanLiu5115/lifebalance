/**
 * LifeBalance - 目标设置页面（简化版）
 *
 * 功能：
 * - 显示每日目标设置
 * - 允许用户配置 4 个分类的目标
 *
 * 完成时间：2026-06-28
 * 版本：2.0.0（简化重构）
 */

import React from 'react';
import { GoalConfig } from '../GoalConfig/GoalConfig';

export const GoalSettingsPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <GoalConfig />
    </div>
  );
};

export default GoalSettingsPage;
