# Agent URGENT-FITNESS 任务：紧急修复今日卡片显示

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🔴 P0
**预计时间**：20 分钟

---

## 🚨 紧急问题

用户反馈今日标签页的健身卡片仍有问题：
1. ❌ 显示"目标: 30分钟"（应该显示"目标: 1次"）
2. ❌ 进度显示"200%"（不应该超过100%）

---

## 📋 具体工作

### 文件：`src/components/Dashboard/TodaySummary.tsx`

#### 问题1：显示"30分钟"而不是"1次"

**检查点1**：第67行，target 设置
```typescript
target: getDailyTarget(today, 'fitness'),
```
- 确保 `getDailyTarget('2026-06-28', 'fitness')` 返回 `1`（不是30）

**检查点2**：第248行，displayValue 计算
```typescript
const displayValue = category.unit === 'count' ? count : duration;
```
- 确保 `category.unit === 'count'` 时，使用 `count` 而不是 `duration`

**检查点3**：第313行，目标显示
```typescript
<span>目标: {targetValue}次</span>
```
- 确保这一行被执行（而不是 else 分支的 formatDuration）

#### 问题2：进度显示"200%"

**位置**：第252-253行

**修改前**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
const progress = category.unit === 'count' ? rawProgress : Math.min(rawProgress, 100);
```

**问题**：
- count 类型也允许超过100%
- 应该限制在100%（除非是超额完成状态）

**修改后**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
// 限制进度条在 0-100% 之间（无论次数还是时长）
const progress = Math.min(Math.max(rawProgress, 0), 100);
```

---

## 🔧 具体修改

### 修改1：第252-253行，限制进度条

**查找**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
const progress = category.unit === 'count' ? rawProgress : Math.min(rawProgress, 100);
```

**替换为**：
```typescript
const rawProgress = (displayValue / targetValue) * 100;
// 限制进度条在 0-100% 之间
const progress = Math.min(Math.max(rawProgress, 0), 100);
```

### 修改2（如果需要）：第322行，检查 formatDuration

**检查第322行是否在错误的代码分支**：
```typescript
<span>目标: {formatDuration(targetValue)}</span>
```

**这个应该在 else 分支（非 count 分类）**：
```typescript
{category.unit === 'count' ? (
  // count 分支：显示"X次"
  <div>...目标: {targetValue}次...</div>
) : (
  // 非 count 分支：显示时间
  <div>...目标: {formatDuration(targetValue)}...</div>
)}
```

---

## ✅ 验收标准

### 显示验证

**今日数据 - 健身卡片**：
- ✅ 显示"目标: 1次"（不是"30分钟"）
- ✅ 进度 0-100%
- ✅ 状态描述正确

### 边界情况

**进度计算测试**：
- ✅ actual = 0, target = 1 → 0%
- ✅ actual = 1, target = 1 → 100%
- ✅ actual = 2, target = 1 → 100%（限制）

---

## 📊 测试步骤

1. **修改代码**
2. **构建测试**：`npm run build`
3. **启动开发服务器**：`npm run dev`
4. **刷新页面**：Cmd+Shift+R（Mac）或 Ctrl+Shift+R（Windows）
5. **验证显示**：
   - ✅ "目标: 1次"
   - ✅ 进度不超过100%

---

## ⚠️ 注意事项

1. **强制刷新**：必须使用 Cmd+Shift+R 清除缓存
2. **检查所有分支**：确保 count 和非 count 分支都正确
3. **进度限制**：所有分类的进度条都限制在 0-100%

---

**完成后输出文件**：`BUGFITNESS_URGENT_OUTPUT.md`
