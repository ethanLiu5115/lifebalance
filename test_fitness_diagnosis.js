// 诊断健身目标问题

console.log('=== 健身目标诊断 ===\n');

// 模拟用户设置
const userSettings = {
  fitnessTargetPerWeek: 5, // 每周5次
  sleepTarget: 300, // 5小时
};

// 测试 getDailyTarget 计算
console.log('1. getDailyTarget 计算');
console.log(`   健身: Math.round(${userSettings.fitnessTargetPerWeek} / 7) = ${Math.round(userSettings.fitnessTargetPerWeek / 7)} 次/天`);
console.log(`   睡眠: ${userSettings.sleepTarget} 分钟/天`);

// 测试 targetValue 显示
console.log('\n2. 今日卡片显示');
const fitnessDailyTarget = Math.round(userSettings.fitnessTargetPerWeek / 7);
console.log(`   target: ${fitnessDailyTarget} 次`);
console.log(`   unit: 'count'`);
console.log(`   显示: "目标: ${fitnessDailyTarget}次"`);

// 测试进度计算
console.log('\n3. 进度计算');
const actualCount = 0; // 假设今天0次
const progress = (actualCount / fitnessDailyTarget) * 100;
console.log(`   实际: ${actualCount} 次`);
console.log(`   目标: ${fitnessDailyTarget} 次`);
console.log(`   进度: ${progress}%`);

// 如果实际次数 > 目标次数，允许超过100%
if (actualCount > fitnessDailyTarget) {
  console.log(`   进度条: ${Math.min(progress, 100)}% (限制100%)`);
} else {
  console.log(`   进度条: ${progress}%`);
}

console.log('\n4. 200% 问题的可能原因');
console.log('   如果显示200%，可能是：');
console.log('   a) targetValue 被错误地设置为 1（而不是 fitnessDailyTarget）');
console.log('   b) 多次调用 formatDuration(targetValue) 导致混乱');
console.log('   c) 代码缓存没有刷新');

console.log('\n=== 诊断完成 ===');
