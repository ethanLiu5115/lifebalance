/**
 * LifeBalance - 功能验证脚本
 */

import { TimeEntryStorage, DailyGoalStorage } from '../lib/storage';
import { getTodayEntries, calculateDailyStats, updateDailyGoal } from '../lib/queries';
import type { TimeEntry } from '../types';

console.log('=== LifeBalance 功能验证 ===\n');

// 1. 测试添加时间记录
console.log('1. 测试添加时间记录');
const result1 = TimeEntryStorage.add({
  category: 'job',
  startTime: '2026-06-25T09:00:00+08:00',
  endTime: '2026-06-25T11:00:00+08:00',
  duration: 120,
  note: '刷招聘网站 + 看面经',
});

if (result1.success) {
  console.log('✅ 求职记录已保存:', result1.data?.id);
} else {
  console.error('❌ 保存失败:', result1.error);
}

// 2. 测试添加健身记录
console.log('\n2. 测试添加健身记录');
const result2 = TimeEntryStorage.add({
  category: 'fitness',
  startTime: '2026-06-25T18:00:00+08:00',
  endTime: '2026-06-25T18:45:00+08:00',
  duration: 45,
  fitnessMode: 'strength',
  note: '力量训练',
});

if (result2.success) {
  console.log('✅ 健身记录已保存:', result2.data?.id);
} else {
  console.error('❌ 保存失败:', result2.error);
}

// 3. 测试查询今日记录
console.log('\n3. 测试查询今日记录');
const todayEntries = getTodayEntries();
console.log(`今日记录总数: ${todayEntries.length}`);
todayEntries.forEach((entry: TimeEntry) => {
  console.log(`  - ${entry.category}: ${entry.duration}分钟`);
});

// 4. 测试计算今日统计
console.log('\n4. 测试计算今日统计');
const stats = calculateDailyStats();
console.log('今日总时长:', stats.totalDuration, '分钟');
console.log('分类统计:', stats.breakdown);

// 5. 测试更新每日目标
console.log('\n5. 测试更新每日目标');
updateDailyGoal();
const goal = DailyGoalStorage.getByDate('2026-06-25');
if (goal) {
  console.log('今日目标状态:', goal.isGoalMet);
  console.log(
    '  - 求职达标:',
    goal.isGoalMet.job ? '✅' : '❌',
    `${goal.actualJob}/${goal.jobTarget}分钟`
  );
  console.log(
    '  - 睡眠达标:',
    goal.isGoalMet.sleep ? '✅' : '❌',
    `${goal.actualSleep}/${goal.sleepTarget}分钟`
  );
  console.log(
    '  - 健身达标:',
    goal.isGoalMet.fitness ? '✅' : '❌',
    `${goal.actualFitness}/${goal.fitnessTarget}次`
  );
}

// 6. 测试删除记录
console.log('\n6. 测试删除记录');
if (result1.data) {
  const deleteResult = TimeEntryStorage.delete(result1.data.id);
  console.log(deleteResult.success ? '✅ 删除成功' : '❌ 删除失败');
}

console.log('\n=== 验证完成 ===');
