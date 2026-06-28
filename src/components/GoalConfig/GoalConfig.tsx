/**
 * LifeBalance - 目标配置组件（简化版）
 *
 * 功能：
 * - 显示 4 个分类的每日目标设置
 * - 允许用户修改目标
 * - 保存和重置功能
 *
 * 完成时间：2026-06-28
 * 版本：2.0.0（简化重构）
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardBody } from '../common/Card';
import { Button } from '../common/Button';
import { ProgressiveGoalStorage } from '../../lib/storage';
import { UserSettingsStorage } from '../../lib/storage';
import type { ProgressiveGoal, UserSettings } from '../../types';

// ========== 组件实现 ==========

export const GoalConfig: React.FC = () => {
  // ========== 状态管理 ==========
  const [jobTarget, setJobTarget] = useState<number>(120);
  const [sleepTarget, setSleepTarget] = useState<number>(5);
  const [analysisTarget, setAnalysisTarget] = useState<number>(60);
  const [fitnessTarget, setFitnessTarget] = useState<number>(5);

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // ========== 数据加载 ==========
  const loadData = useCallback(() => {
    setIsLoading(true);

    try {
      // 加载渐进式目标配置（求职目标）
      const progressiveConfig = ProgressiveGoalStorage.get();
      if (progressiveConfig) {
        setJobTarget(progressiveConfig.currentJobTarget);
      }

      // 加载用户设置（睡眠、分析、健身目标）
      const userSettings = UserSettingsStorage.get();
      // 转换睡眠目标：分钟 → 小时（显示用）
      const sleepHours = Math.round((userSettings.sleepTarget / 60) * 10) / 10;
      setSleepTarget(sleepHours);
      setAnalysisTarget(userSettings.worldcupAnalysisDailyLimit);
      setFitnessTarget(userSettings.fitnessTargetPerWeek);
    } catch (error) {
      console.error('Failed to load goal settings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 初始化加载
  useEffect(() => {
    loadData();
  }, [loadData]);

  // ========== 事件处理 ==========

  /**
   * 保存所有目标设置
   */
  const handleSave = () => {
    // 验证输入
    if (jobTarget <= 0 || jobTarget > 480) {
      alert('求职目标必须在 1-480 分钟之间');
      return;
    }

    if (sleepTarget <= 0 || sleepTarget > 24) {
      alert('睡眠目标必须在 1-24 小时之间');
      return;
    }

    if (analysisTarget < 0 || analysisTarget > 300) {
      alert('分析时间目标必须在 0-300 分钟之间');
      return;
    }

    if (fitnessTarget < 0 || fitnessTarget > 30) {
      alert('健身目标必须在 0-30 次/周之间');
      return;
    }

    setIsSaving(true);

    try {
      // 更新渐进式目标配置（求职目标）
      const progressiveConfig = ProgressiveGoalStorage.get();
      if (progressiveConfig) {
        const updatedProgressiveConfig: ProgressiveGoal = {
          ...progressiveConfig,
          currentJobTarget: jobTarget,
          updatedAt: new Date().toISOString(),
        };
        ProgressiveGoalStorage.save(updatedProgressiveConfig);
      } else {
        // 如果没有配置，创建默认配置
        const defaultConfig: ProgressiveGoal = {
          id: 'job_target',
          startDate: new Date().toISOString().split('T')[0],
          currentJobTarget: jobTarget,
          initialJobTarget: jobTarget,
          targetJobTarget: 300,
          incrementStep: 30,
          incrementInterval: 1,
          adjustmentRule: {
            consecutiveDaysToIncrease: 3,
            consecutiveDaysToDecrease: 2,
            minTarget: 120,
            maxTarget: 300,
          },
          currentConsecutiveMet: 0,
          currentConsecutiveMissed: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        ProgressiveGoalStorage.save(defaultConfig);
      }

      // 更新用户设置（睡眠、分析、健身目标）
      const currentSettings = UserSettingsStorage.get();
      const updatedSettings: UserSettings = {
        ...currentSettings,
        // 转换睡眠目标：小时 → 分钟
        sleepTarget: Math.round(sleepTarget * 60),
        worldcupAnalysisDailyLimit: analysisTarget,
        fitnessTargetPerWeek: fitnessTarget,
        updatedAt: new Date().toISOString(),
      };
      UserSettingsStorage.save(updatedSettings);

      alert('目标设置已保存');
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * 重置为默认配置
   */
  const handleReset = () => {
    if (
      !confirm(
        '确定要重置为默认配置吗？\n\n- 求职目标：120 分钟/天\n- 睡眠目标：5 小时/天\n- 分析时间：60 分钟/天\n- 健身目标：5 次/周'
      )
    ) {
      return;
    }

    // 重置求职目标
    ProgressiveGoalStorage.reset();

    // 重置其他目标为默认值
    const defaultSettings = UserSettingsStorage.get();
    const resetSettings: UserSettings = {
      ...defaultSettings,
      sleepTarget: 300, // 5小时
      worldcupAnalysisDailyLimit: 60,
      fitnessTargetPerWeek: 5,
      updatedAt: new Date().toISOString(),
    };
    UserSettingsStorage.save(resetSettings);

    // 重新加载数据
    loadData();
    alert('已重置为默认配置');
  };

  // ========== 加载状态 ==========
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="text-gray-500">加载中...</div>
      </div>
    );
  }

  // ========== 主渲染 ==========
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <h2 className="text-2xl font-bold text-gray-800">⚙️ 每日目标设置</h2>

      {/* 目标设置表单 */}
      <div className="space-y-4">
        {/* 求职目标 */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">求职目标</div>
                <div className="text-xs text-gray-400 mt-1">每天学习/求职时长</div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={jobTarget}
                  onChange={(e) => setJobTarget(parseInt(e.target.value, 10) || 0)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                  min="1"
                  max="480"
                  step="15"
                />
                <span className="text-gray-600 text-sm">分钟/天</span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* 睡眠目标 */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">睡眠目标</div>
                <div className="text-xs text-gray-400 mt-1">每天睡眠时长</div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={sleepTarget}
                  onChange={(e) => setSleepTarget(parseFloat(e.target.value) || 0)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                  min="1"
                  max="24"
                  step="0.5"
                />
                <span className="text-gray-600 text-sm">小时/天</span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* 分析时间目标 */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">分析时间目标</div>
                <div className="text-xs text-gray-400 mt-1">每日比赛分析时长上限</div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={analysisTarget}
                  onChange={(e) => setAnalysisTarget(parseInt(e.target.value, 10) || 0)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                  min="0"
                  max="300"
                  step="15"
                />
                <span className="text-gray-600 text-sm">分钟/天</span>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* 健身目标 */}
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">健身目标</div>
                <div className="text-xs text-gray-400 mt-1">每周健身次数</div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  value={fitnessTarget}
                  onChange={(e) => setFitnessTarget(parseInt(e.target.value, 10) || 0)}
                  className="w-24 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-right"
                  min="0"
                  max="30"
                  step="1"
                />
                <span className="text-gray-600 text-sm">次/周</span>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* 操作按钮 */}
      <div className="flex space-x-3">
        <Button onClick={handleSave} loading={isSaving} className="flex-1">
          保存设置
        </Button>
        <Button variant="secondary" onClick={handleReset} className="flex-1">
          恢复默认
        </Button>
      </div>
    </div>
  );
};

export default GoalConfig;
