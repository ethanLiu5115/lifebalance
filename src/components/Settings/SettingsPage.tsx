/**
 * LifeBalance - 设置页面
 *
 * 功能：
 * - 目标设置
 * - 通知偏好
 * - 数据管理
 *
 * 完成时间：2026-06-25
 * 版本：1.0.0
 */

import React from 'react';
import { Card, CardBody } from '../common';

export const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">设置</h2>
      </div>

      {/* 占位内容 - MVP版本 */}
      <Card className="animate-fade-in">
        <CardBody>
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚙️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">设置功能</h3>
            <p className="text-gray-500 mb-4">此功能正在开发中</p>
            <p className="text-sm text-gray-400">即将支持：</p>
            <ul className="text-sm text-gray-400 mt-2 space-y-1">
              <li>• 每日目标设置</li>
              <li>• 通知偏好配置</li>
              <li>• 数据导出/导入</li>
              <li>• 账号管理</li>
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default SettingsPage;
