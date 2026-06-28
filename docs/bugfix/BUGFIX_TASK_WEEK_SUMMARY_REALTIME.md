# Bug #16 - 本周标签页无法实时展示

**优先级**：🔴 P0（核心功能失效）
**报告时间**：2026-06-26
**报告人**：用户
**状态**：待立即修复

---

## 问题描述

**症状**：
- 录入时间后，"本周"标签页不刷新
- 已录入的数据也不显示
- 页面显示"本周还没有任何记录"
- 点击刷新按钮后仍然显示空数据

**期望行为**：
- 录入后立即显示在"本周"标签页
- 点击刷新按钮立即更新数据
- 最低期望：点击一次刷新就显示

---

## 复现步骤

1. 录入一条或多条时间记录（任何分类）
2. 点击"本周"标签
3. 观察显示"本周还没有任何记录"
4. 点击刷新按钮
5. 数据仍然不显示

---

## 相关文件

**核心文件**：
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据看板组件
- `src/lib/queries.ts` - 数据查询函数（`calculateWeeklyStats`, `getWeekEntries`）
- `src/store/timeStore.ts` - 时间数据状态管理

---

## 问题分析

### 1. WeekSummary 组件

**代码位置**：`WeekSummary.tsx:84-124`

**数据加载逻辑**：
```typescript
const [weekStats, setWeekStats] = useState(() => calculateWeeklyStats());
const [entries, setEntries] = useState(() => getWeekEntries());

const refreshData = useCallback(() => {
  refreshEntries();  // 从 store 刷新
  setWeekStats(calculateWeeklyStats());
  setEntries(getWeekEntries());
}, [refreshEntries]);
```

**观察**：
- 使用 `calculateWeeklyStats()` 和 `getWeekEntries()` 查询数据
- 有定时刷新（每10秒）
- 有 storage 事件监听
- 有手动刷新按钮

**问题点**：
- `refreshEntries()` 可能没有正确刷新数据
- `calculateWeeklyStats()` 可能返回空数据
- 需要验证这两个函数是否真的能查询到数据

---

### 2. 需要检查的查询函数

#### calculateWeeklyStats()

**位置**：`src/lib/queries.ts`

**功能**：计算本周统计数据
**可能问题**：
- 日期范围计算错误
- 从 store 查询时返回空
- 数据过滤逻辑有问题

#### getWeekEntries()

**位置**：`src/lib/queries.ts`

**功能**：获取本周所有记录
**可能问题**：
- 查询条件错误
- 返回空数组
- 日期过滤有问题

#### refreshEntries()

**位置**：`src/store/timeStore.ts`

**功能**：从 localStorage 刷新数据到 store
**可能问题**：
- 没有真正从 localStorage 读取
- 数据更新后 store 没有变化

---

## 修复方案

### 方案 1：验证数据查询逻辑

**步骤**：
1. 检查 `calculateWeeklyStats()` 返回的数据
2. 检查 `getWeekEntries()` 返回的数据
3. 检查 localStorage 中是否有数据
4. 检查 `refreshEntries()` 是否真的刷新数据

**验证方法**：
- 在 `refreshData()` 函数中添加 `console.log`
- 打印 `weekStats`、`entries`、localStorage 数据
- 查看浏览器控制台输出

---

### 方案 2：优化刷新逻辑

**当前逻辑**：
```typescript
const refreshData = useCallback(() => {
  refreshEntries();
  setWeekStats(calculateWeeklyStats());
  setEntries(getWeekEntries());
}, [refreshEntries]);
```

**问题**：
- `refreshEntries()` 可能是异步操作，但没有等待
- 调用 `calculateWeeklyStats()` 时，store 可能还没更新

**修复**：
```typescript
const refreshData = useCallback(async () => {
  await refreshEntries();  // 等待刷新完成
  setWeekStats(calculateWeeklyStats());
  setEntries(getWeekEntries());
}, [refreshEntries]);
```

---

### 方案 3：强制重新渲染

如果数据确实是空的，可能需要：
- 检查 localStorage 是否有数据
- 检查 store 是否正确加载数据
- 检查日期过滤逻辑

---

## 验证步骤

1. **添加日志**：
   - 在 `refreshData()` 中添加 `console.log`
   - 打印 weekStats、entries、localStorage

2. **测试场景**：
   - 录入 1 条记录 → 检查 console.log
   - 点击刷新按钮 → 检查 console.log
   - 检查 localStorage 是否有数据

3. **定位问题**：
   - localStorage 有数据，但 weekStats 为空 → `calculateWeeklyStats()` 有问题
   - localStorage 有数据，但 entries 为空 → `getWeekEntries()` 有问题
   - localStorage 有数据，但 store 为空 → `refreshEntries()` 有问题

---

## 完成标准

- [ ] 录入数据后，"本周"标签页立即显示
- [ ] 点击刷新按钮数据立即更新
- [ ] 不再显示"本周还没有任何记录"（除非真的没有数据）
- [ ] 数据准确（与录入的数据一致）
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

---

## 时间估计

1-2 小时

---

## 开始

1. 先添加日志验证数据
2. 定位问题根源
3. 实施修复
4. 测试验证

开始吧！
