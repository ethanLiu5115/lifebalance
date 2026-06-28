# Agent URGENT-FITNESS-DISPLAY 任务：紧急修复今日卡片

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🔴 P0
**预计时间**：30 分钟

---

## 🚨 紧急问题

用户反馈今日标签页的健身卡片显示错误：
1. ❌ 显示"目标: 30分钟"（应该显示"目标: 1次"）
2. ❌ 进度显示"200%"（不应该超过100%）

---

## 📋 诊断与修复任务

### 步骤1：诊断问题

#### 1.1 检查 getDailyTarget 返回值

**在组件中添加临时调试代码**：
```typescript
// 在 TodaySummary 组件顶部添加
useEffect(() => {
  console.log('=== Fitness Debug ===');
  console.log('getDailyTarget(today, fitness):', getDailyTarget(today, 'fitness'));
  console.log('CATEGORIES:', CATEGORIES);
  console.log('stats.breakdown:', stats.breakdown);
  console.log('stats.fitnessCount:', stats.fitnessCount);
}, [stats]);
```

**在浏览器控制台验证**：
- 打开开发者工具（F12）
- 进入"今日"标签页
- 查看 console 输出
- **截图保存到输出文件**

#### 1.2 检查关键数据

**检查点**：
1. `getDailyTarget(today, 'fitness')` 返回什么值？（应该是1）
2. `stats.breakdown['fitness']` 返回什么值？（应该是时长，单位：分钟）
3. `stats.fitnessCount` 返回什么值？（应该是次数，单位：次）
4. `category.target` 的值是多少？
5. `category.unit` 的值是多少？

---

### 步骤2：修复问题

#### 修复1：强制限制进度条（第252-253行）

**修改前**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
const progress = category.unit === 'count' ? rawProgress : Math.min(rawProgress, 100);
```

**修改后**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
// 强制限制进度条在 0-100% 之间
const progress = Math.min(Math.max(rawProgress, 0), 100);
```

**理由**：
- 无论次数还是时长，进度条都不应该超过100%
- 超额完成可以用状态描述显示，不需要进度条超过100%

#### 修复2（如果需要）：添加调试日志

**在显示"目标"的地方添加 console.log**：
```typescript
{category.unit === 'count' ? (
  <div className="flex justify-between text-xs">
    <span>目标: {targetValue}次</span>
    {/* 添加调试 */}
    {process.env.NODE_ENV === 'development' && (
      <span style={{fontSize: '10px', color: '#999'}}>
        (debug: targetValue={targetValue}, unit={category.unit})
      </span>
    )}
    <span className={getFitnessDisplay(displayValue, targetValue).color}>
      {getFitnessDisplay(displayValue, targetValue).icon}{' '}
      {getFitnessDisplay(displayValue, targetValue).message}
    </span>
  </div>
) : (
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

### 必须满足

1. **显示正确**：
   - ✅ "目标: 1次"（不是"30分钟"）
   - ✅ 进度 0-100%
   - ✅ 无"200%"或其他异常值

2. **构建通过**：
   - ✅ `npm run build` 0 errors

3. **调试信息**：
   - ✅ 输出文件包含控制台截图或日志
   - ✅ 说明根本原因

---

## 📊 测试步骤

1. **修改代码**
2. **构建**：`npm run build`
3. **启动**：`npm run dev`
4. **强制刷新**：Cmd+Shift+R（Mac）
5. **验证**：
   - 打开控制台查看调试信息
   - 检查健身卡片显示
   - 确认无"30分钟"
   - 确认进度 ≤ 100%

---

## ⚠️ 注意事项

1. **必须强制刷新**：清除浏览器缓存
2. **控制台截图**：将调试信息截图保存
3. **说明根本原因**：在输出文件中说明问题根源

---

**完成后输出文件**：`URGENT_DISPLAY_FIX_OUTPUT.md`
