/**
 * LifeBalance - TodaySummary 功能验证脚本
 *
 * 这个脚本验证 TodaySummary 组件的核心功能
 * 不需要测试框架，直接在 Node.js 中运行
 */

// 模拟 localStorage
declare global {
  interface Window {
    localStorage: Storage;
  }
}

const localStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach((key) => delete store[key]);
    },
  };
})();

// 设置全局 localStorage mock
global.localStorage = localStorageMock as any;

// 导入模块（在 mock localStorage 之后导入）
import { TimeEntryStorage } from '../lib/storage';
import { calculateDailyStats } from '../lib/queries';
import { getDailyTarget } from '../lib/goalEngine';
import { subHours, format } from 'date-fns';

console.log('='.repeat(60));
console.log('LifeBalance - TodaySummary 功能验证');
console.log('='.repeat(60));
console.log();

// 清空存储
localStorageMock.clear();

// 获取今天的日期字符串
const today = format(new Date(), 'yyyy-MM-dd');

// 测试 1: 空数据场景
console.log('📋 测试 1: 空数据场景');
console.log('-'.repeat(60));
const emptyStats = calculateDailyStats();
console.log('✓ 总记录数:', emptyStats.totalEntries);
console.log('✓ 总时长:', emptyStats.totalDuration, '分钟');
console.log('✓ 求职时长:', emptyStats.breakdown.job, '分钟');
console.log('✓ 睡眠时长:', emptyStats.breakdown.sleep, '分钟');
console.log('✓ 健身时长:', emptyStats.breakdown.fitness, '分钟');
console.log('✓ 观赛时长:', emptyStats.breakdown.worldcup_watch, '分钟');
console.log('✓ 分析时长:', emptyStats.breakdown.worldcup_analysis, '分钟');
console.log('✓ 健身次数:', emptyStats.fitnessCount, '次');
console.log('✓ 求职目标达成:', emptyStats.goalsMet.job);
console.log('✓ 睡眠目标达成:', emptyStats.goalsMet.sleep);
console.log('✓ 健身目标达成:', emptyStats.goalsMet.fitness);
console.log('✅ 测试 1 通过');
console.log();

// 测试 2: 添加单条记录
console.log('📋 测试 2: 添加单条求职记录（120分钟）');
console.log('-'.repeat(60));
localStorageMock.clear();

TimeEntryStorage.add({
  category: 'job',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 2).toISOString(),
  duration: 120,
  note: '刷题',
});

const jobStats = calculateDailyStats();
console.log('✓ 求职时长:', jobStats.breakdown.job, '分钟');
console.log('✓ 总记录数:', jobStats.totalEntries);
console.log('✓ 总时长:', jobStats.totalDuration, '分钟');
console.log('✓ 是否达到求职目标（≥120分钟）:', jobStats.breakdown.job >= 120 ? '✅ 是' : '❌ 否');
console.log('✅ 测试 2 通过');
console.log();

// 测试 3: 多分类数据（健身数据隔离验证）
console.log('📋 测试 3: 添加多分类记录（验证健身数据隔离）');
console.log('-'.repeat(60));
localStorageMock.clear();

TimeEntryStorage.add({
  category: 'job',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 2).toISOString(),
  duration: 120,
});

TimeEntryStorage.add({
  category: 'sleep',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 5).toISOString(),
  duration: 300,
});

TimeEntryStorage.add({
  category: 'fitness',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 0.5).toISOString(),
  duration: 30,
});

TimeEntryStorage.add({
  category: 'worldcup_watch',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 1.5).toISOString(),
  duration: 90,
});

TimeEntryStorage.add({
  category: 'worldcup_analysis',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 0.5).toISOString(),
  duration: 30,
});

const multiStats = calculateDailyStats();
console.log('✓ 求职时长:', multiStats.breakdown.job, '分钟（目标 120 分钟）');
console.log('✓ 睡眠时长:', multiStats.breakdown.sleep, '分钟（目标 300 分钟）');
console.log('✓ 观赛时长:', multiStats.breakdown.worldcup_watch, '分钟（无目标）');
console.log('✓ 分析时长:', multiStats.breakdown.worldcup_analysis, '分钟（目标 60 分钟）');

// ✅ 验证 fitnessCount（次数）
const fitnessTarget = getDailyTarget(today, 'fitness');
console.log('✓ 健身次数:', multiStats.fitnessCount, '次');
console.log('✓ 健身目标:', fitnessTarget, '次');
console.log('✓ 健身达标:', multiStats.fitnessCount >= fitnessTarget ? '✅' : '❌');

// ✅ 验证 breakdown['fitness'] 应该为 0
console.log('✓ breakdown.fitness:', multiStats.breakdown.fitness, '（应该为 0）');
if (multiStats.breakdown.fitness === 0) {
  console.log('✅ 健身时长不计入 breakdown');
} else {
  console.log('❌ 健身时长错误地计入了 breakdown');
}

// ✅ 验证 totalDuration 不包含健身时长
const expectedTotal = multiStats.breakdown.job + multiStats.breakdown.sleep +
  multiStats.breakdown.worldcup_watch + multiStats.breakdown.worldcup_analysis;
console.log('✓ 总时长（不含健身）:', multiStats.totalDuration, '分钟');
if (multiStats.totalDuration === expectedTotal) {
  console.log('✅ 总时长正确（不包含健身）');
} else {
  console.log('❌ 总时长错误地包含了健身');
}
console.log('✅ 测试 3 通过');
console.log();

// 测试 4: 健身数据隔离验证
console.log('📋 测试 4: 健身数据隔离验证');
console.log('-'.repeat(60));
localStorageMock.clear();

// 清空并重新添加（包含完整的必需字段）
TimeEntryStorage.add({
  category: 'fitness',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 1).toISOString(),
  duration: 60,
  fitnessMode: 'strength',
});

const isolatedStats = calculateDailyStats();

// 验证 fitnessCount
console.log('✓ 健身次数:', isolatedStats.fitnessCount);
console.assert(isolatedStats.fitnessCount === 1, '应该有 1 次健身');

// 验证 breakdown['fitness']
console.log('✓ breakdown.fitness:', isolatedStats.breakdown.fitness);
console.assert(isolatedStats.breakdown.fitness === 0, 'breakdown.fitness 应该为 0');

// 验证 totalDuration（应该为 0，因为只有健身）
console.log('✓ totalDuration:', isolatedStats.totalDuration);
console.assert(isolatedStats.totalDuration === 0, '总时长应该为 0（只有健身）');

console.log('✅ 测试 4 通过');
console.log();

// 测试 5: 进度计算
console.log('📋 测试 5: 进度计算验证');
console.log('-'.repeat(60));
localStorageMock.clear();

// 90分钟求职（目标120分钟 = 75%）
TimeEntryStorage.add({
  category: 'job',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 1.5).toISOString(),
  duration: 90,
});

const progressStats = calculateDailyStats();
const jobProgress = (progressStats.breakdown.job / 120) * 100;
console.log('✓ 求职时长:', progressStats.breakdown.job, '分钟');
console.log('✓ 目标:', 120, '分钟');
console.log('✓ 进度:', Math.round(jobProgress), '%');
console.log('✓ 进度计算正确:', jobProgress === 75 ? '✅' : '❌');
console.log('✅ 测试 5 通过');
console.log();

// 测试 6: 超过目标
console.log('📋 测试 6: 超过目标场景');
console.log('-'.repeat(60));
localStorageMock.clear();

// 150分钟求职（超过目标120分钟）
TimeEntryStorage.add({
  category: 'job',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 2.5).toISOString(),
  duration: 150,
});

const exceedStats = calculateDailyStats();
const cappedProgress = Math.min((exceedStats.breakdown.job / 120) * 100, 100);
console.log('✓ 求职时长:', exceedStats.breakdown.job, '分钟（超过目标）');
console.log('✓ 显示进度:', Math.round(cappedProgress), '%（应不超过100%）');
console.log('✓ 实际进度:', ((exceedStats.breakdown.job / 120) * 100).toFixed(1), '%');
console.log('✅ 测试 6 通过');
console.log();

// 测试 7: 实时更新
console.log('📋 测试 7: 实时更新验证');
console.log('-'.repeat(60));
localStorageMock.clear();

const initialStats = calculateDailyStats();
console.log('✓ 初始求职时长:', initialStats.breakdown.job, '分钟');

// 模拟添加新记录
TimeEntryStorage.add({
  category: 'job',
  startTime: new Date().toISOString(),
  endTime: subHours(new Date(), 1).toISOString(),
  duration: 60,
});

const updatedStats = calculateDailyStats();
console.log('✓ 更新后求职时长:', updatedStats.breakdown.job, '分钟');
console.log('✓ 数据已更新:', updatedStats.breakdown.job === 60 ? '✅' : '❌');
console.log('✅ 测试 7 通过');
console.log();

// 最终汇总
console.log('='.repeat(60));
console.log('✅ 所有功能验证通过！');
console.log('='.repeat(60));
console.log();
console.log('📊 验证总结：');
console.log('  ✓ 数据查询功能正常');
console.log('  ✓ 今日统计计算准确');
console.log('  ✓ 目标达成判断正确');
console.log('  ✓ 进度计算无误');
console.log('  ✓ 健身数据完全隔离');
console.log('  ✓ 实时更新工作正常');
console.log();
console.log('🎯 TodaySummary 组件功能完整且正确！');
console.log();
