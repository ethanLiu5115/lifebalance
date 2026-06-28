# Agent BUG-FITNESS-3 任务：验证今日卡片显示

**创建时间**：2026-06-28  
**TL**：Claude  
**优先级**：🔴 High  
**预计时间**：20 分钟

---

## 🎯 任务目标

验证今日数据中健身卡片的显示是否正确，确保显示"目标1次"而不是"目标30分钟"。

---

## 📋 具体工作

### 文件：src/components/Dashboard/TodaySummary.tsx

**当前状态**：根据代码审查，TodaySummary 的健身卡片**已经使用了正确的逻辑**：
- ✅ `unit: 'count'` 已设置（第68行）
- ✅ 显示"目标: X次"
- ✅ 使用 `getFitnessDisplay()` 显示状态

**你的任务**：

1. **验证代码逻辑**
   - 检查第63-69行的分类配置
   - 确认 `unit: 'count'`
   - 确认 `target: getDailyTarget(today, 'fitness')`

2. **检查 formatDuration 误用**
   ```bash
   grep -n "formatDuration" src/components/Dashboard/TodaySummary.tsx
   ```
   - ✅ 只有非健身分类使用 formatDuration
   - ❌ 健身分类不应该调用 formatDuration

3. **如果发现问题**：按以下方式修复

**正确的显示逻辑**（第310-318行）：
```typescript
{category.unit === 'count' ? (
  // 健身：显示状态描述而非百分比
  <div className="flex justify-between text-xs">
    <span>目标: {targetValue}次</span>
    <span className={getFitnessDisplay(displayValue, targetValue).color}>
      {getFitnessDisplay(displayValue, targetValue).icon}{' '}
      {getFitnessDisplay(displayValue, targetValue).message}
    </span>
  </div>
) : (
  // 其他分类：显示百分比
  <div className="flex justify-between text-xs text-gray-600">
    <span>目标: {formatDuration(targetValue)}</span>
    <span className={isGoalMet ? 'text-green-600 font-semibold' : ''}>
      {Math.round(progress)}%
    </span>
  </div>
)}
```

---

## ✅ 验收标准

### 代码验证

1. **unit 字段**：
   ```typescript
   unit: 'count',  // ✅ 确保是 'count'
   ```

2. **getDailyTarget 返回值**：
   - `getDailyTarget('2026-06-28', 'fitness')` 应该返回 `1`（次/天）

3. **formatDuration 使用**：
   - ✅ 只有非健身分类调用
   - ❌ 健身分类不调用

### 显示效果验证

**今日数据（TodaySummary）- 健身卡片**：
- ✅ 实际值：`0次`
- ✅ 目标值：`1次`（不是"30分钟"）
- ✅ 状态：`❌ 0/1次，未完成`

---

## 📊 测试步骤

1. **启动开发服务器**：
   ```bash
   npm run dev
   ```

2. **进入"今日"标签页**

3. **检查健身卡片**：
   - ✅ 显示：`🏋️ 健身`
   - ✅ 实际值：`0次`
   - ✅ 目标值：`1次`
   - ✅ 状态：`❌ 0/1次，未完成`
   - ✅ **不显示**"30分钟"、"300分钟"等时间单位

---

## ⚠️ 可能的情况

**如果代码已经是正确的**：
- 输出报告中说明"已验证，代码逻辑正确"
- 描述验证过程
- 如果显示仍有问题，可能是其他原因（如缓存、数据等）

**如果需要修复**：
- 按上述方式修改
- 说明修改原因
- 提供修改前后的对比

---

**完成后输出文件**：`BUGFITNESS3_OUTPUT.md`
