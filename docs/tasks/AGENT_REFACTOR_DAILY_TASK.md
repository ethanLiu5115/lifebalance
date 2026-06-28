# Agent REFACTOR-1 任务：修改 calculateDailyStats

**创建时间**：2026-06-28
**TL**：Claude
**优先级**：🟡 P1
**预计时间**：30 分钟

---

## 🎯 任务目标

修改 `calculateDailyStats` 函数，确保健身数据不影响总时长统计。

---

## 📋 具体工作

### 文件：`src/lib/queries.ts`

**函数**：`calculateDailyStats`（第112-147行）

### 修改要求

#### 修改1：breakdown['fitness'] = 0

**修改前**（第129行）：
```typescript
entries.forEach((entry) => {
  breakdown[entry.category] += entry.duration;  // ❌ fitness 也累加时长
  if (entry.category === 'fitness') {
    fitnessCount++;  // ✅ 次数统计正确
  }
});
```

**修改后**：
```typescript
entries.forEach((entry) => {
  if (entry.category !== 'fitness') {
    breakdown[entry.category] += entry.duration;  // ✅ 非 fitness 累加时长
  }
  if (entry.category === 'fitness') {
    fitnessCount++;  // ✅ 次数统计
  }
});
```

**或者更简洁的方式**：
```typescript
entries.forEach((entry) => {
  if (entry.category !== 'fitness') {
    breakdown[entry.category] += entry.duration;
  }
  if (entry.category === 'fitness') {
    fitnessCount++;
  }
});
```

#### 修改2：totalDuration 排除健身

**修改前**（第138行）：
```typescript
totalDuration: Object.values(breakdown).reduce((sum, val) => sum + val, 0),
// ❌ 包含 fitness 时长
```

**修改后**：
```typescript
totalDuration: Object.values(breakdown)
  .filter((_, index) => index !== 'fitness')
  .reduce((sum, val) => sum + val, 0),
// ✅ 排除 fitness 时长
```

---

## ✅ 验收标准

### 功能验证

1. **breakdown['fitness'] 始终为 0**
   - 即使录入健身记录
   - `breakdown['fitness']` 也应该是 0

2. **totalDuration 不包含健身时长**
   - 如果只录了30分钟健身
   - `totalDuration` 应该是 0（不是 30）

3. **fitnessCount 正常统计**
   - 录入1次健身 → `fitnessCount = 1`
   - 录入2次健身 → `fitnessCount = 2`

### 编译验证

```bash
npm run build
# ✅ 0 errors
```

---

## 📊 测试步骤

1. **修改代码**
2. **构建**：`npm run build`
3. **启动**：`npm run dev`
4. **录入健身记录**（补录任意时长）
5. **验证**：
   - ✅ 今日总时长不包含健身时长
   - ✅ fitnessCount 正常显示
   - ✅ breakdown['fitness'] = 0

---

**完成后输出文件**：`REFACTOR_DAILY_OUTPUT.md`
