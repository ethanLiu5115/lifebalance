/**
 * LifeBalance - 赛程页面
 *
 * 功能：
 * - 显示今日/本周赛程
 * - 世界杯比赛时间
 * - 提醒设置
 *
 * 完成时间：2026-06-25
 * 版本：1.0.0
 */

import React from 'react';
import { Card, CardBody } from '../common';

export const MatchesPage: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">赛程</h2>
      </div>

      {/* 占位内容 - MVP版本 */}
      <Card className="animate-fade-in">
        <CardBody>
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚽</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">赛程功能</h3>
            <p className="text-gray-500 mb-4">此功能正在开发中</p>
            <p className="text-sm text-gray-400">即将支持：</p>
            <ul className="text-sm text-gray-400 mt-2 space-y-1">
              <li>• 世界杯比赛时间表</li>
              <li>• 比赛提醒设置</li>
              <li>• 观赛计划记录</li>
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default MatchesPage;
