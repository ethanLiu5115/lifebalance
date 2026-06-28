# Agent REFACTOR-3 任务：更新测试用例

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🟡 P1
**预计时间**：30 分钟

---

## 🎯 任务目标

更新测试用例，确保与新的数据逻辑一致。

---

## 📋 具体工作

### 文件：`src/test/verify-today-summary.ts`

**当前问题**（第101-133行）：
```typescript
// 测试 3：验证多分类统计
TimeEntryStorage.add({
  category: 'fitness',
  duration: 30,  // 健身 30 分钟
});

const multiStats = calculateDailyStats();
console.log('✓ 健身时长:', multiStats.breakdown.fitness, '分钟（目标 30 分钟）');
console.log('✓ 健身达标:', multiStats.breakdown.fitness >= 30 ? '✅' : '❌');  // ❌ 错误
```

**问题**：
- 测试期望 `breakdown.fitness >= 30` 判断达标
- 但实际应该用 `fitnessCount >= fitnessTarget` 判断
- **当前代码能通过测试，但测试逻辑是错误的**

### 修改要求

#### 修改1：更新测试 3 的逻辑

**修改前**：
```typescript
TimeEntryStorage.add({
  category: 'fitness',
  duration: 30,
});

const multiStats = calculateDailyStats();
console.log('✓ 健身时长:', multiStats.breakdown.fitness, '分钟（目标 30 分钟）');
console.log('✓ 健身达标:', multiStats.breakdown.fitness >= 30 ? '✅' : '❌');
```

**修改后**：
```typescript
// 添加健身记录
TimeEntryStorage.add({
  category: 'fitness',
  duration: 30,
});

const multiStats = calculateDailyStats();

// ✅ 验证 fitnessCount（次数）
console.log('✓ 健身次数:', multiStats.fitnessCount, '次');
console.log('✓ 健身目标:', getDailyTarget(today, 'fitness'), '次');
console.log('✓ 健身达标:', multiStats.fitnessCount >= getDailyTarget(today, 'fitness') ? '✅' : '❌');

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
```

#### 修改2：添加新的测试用例

**添加测试：健身数据隔离验证**
```typescript
// 测试 4：验证健身数据隔离
console.log('\n--- 测试 4：健身数据隔离 ---');

// 清空并重新添加
TimeEntryStorage.clear();
TimeEntryStorage.add({
  category: 'fitness',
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
```

---

## ✅ 验收标准

### 测试逻辑

1. **测试 3 更新**：
   - ✅ 使用 `fitnessCount` 判断达标
   - ✅ 验证 `breakdown['fitness'] = 0`
   - ✅ 验证 `totalDuration` 不包含健身

2. **测试 4 新增**：
   - ✅ 验证健身数据完全隔离
   - ✅ `totalDuration` 不包含健身

### 测试通过

```bash
npm run test  # 或运行测试脚本
# ✅ 所有测试通过
```

---

## 📊 测试步骤

1. **修改测试文件**
2. **运行测试**：`npm run test` 或 `npx tsx src/test/verify-today-summary.ts`
3. **验证输出**：
   - ✅ "breakdown.fitness: 0（应该为 0）"
   - ✅ "总时长正确（不包含健身）"
   - ✅ "测试 4 通过"

---

**完成后输出文件**：`REFACTOR_TEST_OUTPUT.md`
