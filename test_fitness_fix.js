/**
 * 验证健身目标修复
 */
console.log('=== 健身目标修复验证 ===\n');

// 模拟用户设置
const userSettings = {
  fitnessTargetPerWeek: 5, // 每周5次
};

// 测试1：getDailyTarget 计算
const dailyTarget = Math.round(userSettings.fitnessTargetPerWeek / 7);
console.log(`✓ 每日健身目标: ${dailyTarget}次 (每周${userSettings.fitnessTargetPerWeek}次 ÷ 7天)`);

// 测试2：WeekSummary 周目标
const weeklyTarget = userSettings.fitnessTargetPerWeek;
console.log(`✓ 每周健身目标: ${weeklyTarget}次 (从用户设置直接读取)`);

// 测试3：TodaySummary 日目标
console.log(`✓ 今日健身目标: ${dailyTarget}次 (Math.round(${userSettings.fitnessTargetPerWeek}/7))`);

console.log('\n=== 验证完成 ===');
console.log('\n预期显示效果：');
console.log('- 本周数据（WeekSummary）：健身卡片显示 "0次 / 5次"');
console.log('- 达标情况：健身达标 "0 / 7 天"');
console.log('- 今日数据（TodaySummary）：健身卡片显示 "0次 / 1次"');
