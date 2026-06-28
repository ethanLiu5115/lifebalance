/**
 * LifeBalance - 数据层功能验证脚本
 *
 * 在浏览器控制台或 Node.js 环境运行此脚本
 * 注意：需要 LocalStorage 环境（浏览器环境）
 */

// 由于 LocalStorage 是浏览器 API，我们创建一个简单的测试
// 实际测试应该在应用启动后进行

import {
  storage,
  TimeEntryStorage,
  DailyGoalStorage,
  ProgressiveGoalStorage,
  UserSettingsStorage,
} from './storage';
import { getTodayEntries, calculateDailyStats } from './queries';
import type { TimeEntry, DailyGoal } from '../types';

// ========== 测试数据 ==========

const testTimeEntry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'> = {
  category: 'job',
  startTime: '2026-06-25T09:00:00+08:00',
  endTime: '2026-06-25T11:00:00+08:00',
  duration: 120,
  note: '刷招聘网站',
};

const testDailyGoal: DailyGoal = {
  date: '2026-06-25',
  jobTarget: 120,
  sleepTarget: 300,
  fitnessTarget: 1,
  actualJob: 120,
  actualSleep: 300,
  actualFitness: 1,
  actualWorldcupWatch: 0,
  actualWorldcupAnalysis: 0,
  isGoalMet: {
    job: true,
    sleep: true,
    fitness: true,
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// ========== 测试函数 ==========

export function runDataLayerTests(): void {
  console.log('🧪 开始数据层功能测试...\n');

  // 清空数据
  storage.clearAll();
  console.log('✅ 已清空测试数据\n');

  // 测试 1: TimeEntry CRUD
  console.log('📝 测试 1: TimeEntry CRUD');
  testTimeEntryCRUD();

  // 测试 2: DailyGoal CRUD
  console.log('\n📝 测试 2: DailyGoal CRUD');
  testDailyGoalCRUD();

  // 测试 3: ProgressiveGoal
  console.log('\n📝 测试 3: ProgressiveGoal');
  testProgressiveGoal();

  // 测试 4: UserSettings
  console.log('\n📝 测试 4: UserSettings');
  testUserSettings();

  // 测试 5: 查询函数
  console.log('\n📝 测试 5: 查询函数');
  testQueries();

  console.log('\n✅ 所有测试完成！');
}

function testTimeEntryCRUD(): void {
  // 添加记录
  const addResult = TimeEntryStorage.add(testTimeEntry);
  if (addResult.success && addResult.data) {
    console.log('✅ 添加记录成功:', addResult.data.id);
  } else {
    console.error('❌ 添加记录失败:', addResult.error);
    return;
  }

  // 查询所有记录
  const allEntries = TimeEntryStorage.getAll();
  console.log(`✅ 查询所有记录: 共 ${allEntries.length} 条`);

  // 根据 ID 查询
  const entry = TimeEntryStorage.getById(addResult.data!.id);
  if (entry) {
    console.log('✅ 根据 ID 查询成功:', entry.id);
  } else {
    console.error('❌ 根据 ID 查询失败');
  }

  // 更新记录
  const updateResult = TimeEntryStorage.update(addResult.data!.id, { note: '更新备注' });
  if (updateResult.success) {
    console.log('✅ 更新记录成功');
  } else {
    console.error('❌ 更新记录失败:', updateResult.error);
  }

  // 删除记录
  const deleteResult = TimeEntryStorage.delete(addResult.data!.id);
  if (deleteResult.success) {
    console.log('✅ 删除记录成功');
  } else {
    console.error('❌ 删除记录失败:', deleteResult.error);
  }
}

function testDailyGoalCRUD(): void {
  // 保存目标
  const saveResult = DailyGoalStorage.save(testDailyGoal);
  if (saveResult.success) {
    console.log('✅ 保存目标成功:', saveResult.data?.date);
  } else {
    console.error('❌ 保存目标失败:', saveResult.error);
    return;
  }

  // 根据日期查询
  const goal = DailyGoalStorage.getByDate(testDailyGoal.date);
  if (goal) {
    console.log('✅ 根据日期查询成功:', goal.date);
  } else {
    console.error('❌ 根据日期查询失败');
  }

  // 日期范围查询
  const goals = DailyGoalStorage.getByDateRange('2026-06-25', '2026-06-25');
  console.log(`✅ 日期范围查询: 共 ${goals.length} 条`);

  // 删除目标
  const deleteResult = DailyGoalStorage.delete(testDailyGoal.date);
  if (deleteResult.success) {
    console.log('✅ 删除目标成功');
  } else {
    console.error('❌ 删除目标失败:', deleteResult.error);
  }
}

function testProgressiveGoal(): void {
  // 获取配置
  const config = ProgressiveGoalStorage.get();
  if (config) {
    console.log('✅ 获取渐进式目标配置:', config.currentJobTarget, '分钟');
  } else {
    console.error('❌ 获取配置失败');
  }

  // 重置为默认配置
  const resetResult = ProgressiveGoalStorage.reset();
  if (resetResult.success) {
    console.log('✅ 重置为默认配置:', resetResult.data?.currentJobTarget, '分钟');
  } else {
    console.error('❌ 重置失败:', resetResult.error);
  }
}

function testUserSettings(): void {
  // 获取设置
  const settings = UserSettingsStorage.get();
  console.log('✅ 获取用户设置:', settings.themeMode);

  // 更新设置
  const updateResult = UserSettingsStorage.save({ themeMode: 'dark' });
  if (updateResult.success) {
    console.log('✅ 更新设置成功:', updateResult.data?.themeMode);
  } else {
    console.error('❌ 更新设置失败:', updateResult.error);
  }
}

function testQueries(): void {
  // 添加一条测试记录
  TimeEntryStorage.add({
    category: 'fitness',
    startTime: '2026-06-25T18:00:00+08:00',
    endTime: '2026-06-25T19:00:00+08:00',
    duration: 60,
    fitnessMode: 'strength',
  });

  // 查询今日记录
  const todayEntries = getTodayEntries();
  console.log(`✅ 查询今日记录: 共 ${todayEntries.length} 条`);

  // 计算今日统计
  const stats = calculateDailyStats();
  console.log('✅ 计算今日统计:', {
    totalDuration: stats.totalDuration,
    breakdown: stats.breakdown,
  });
}

// ========== 运行测试 ==========

// 如果在浏览器环境，直接运行
if (typeof window !== 'undefined') {
  console.log('🌐 检测到浏览器环境');
  runDataLayerTests();
}
