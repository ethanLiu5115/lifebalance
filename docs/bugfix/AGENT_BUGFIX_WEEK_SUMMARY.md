# Agent Bugfix-1 - 修复本周标签页实时性问题

## 🎯 任务目标

修复本周标签页无法实时展示数据的问题，确保录入后立即显示，刷新按钮正常工作。

## 📋 前置条件

- ✅ Sprint 1 & 2 所有功能已完成
- ✅ 开发环境可运行（npm run dev）

## 📚 参考文档

1. **Bug 任务文件**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/bugfix/BUGFIX_TASK_WEEK_SUMMARY_REALTIME.md
2. **WeekSummary 组件**：`src/components/Dashboard/WeekSummary.tsx`
3. **数据查询函数**：`src/lib/queries.ts`（`calculateWeeklyStats`, `getWeekEntries`）
4. **数据存储**：`src/store/timeStore.ts`

## 🔨 核心任务

### 1. 诊断问题

**步骤**：
1. 启动应用（`npm run dev`）
2. 录入一条时间记录
3. 点击"本周"标签
4. 打开浏览器控制台，查看日志
5. 检查是否显示"本周还没有任何记录"
6. 点击刷新按钮，观察是否更新

**需要检查的代码**：

#### 检查点 1：WeekSummary 的 refreshData 函数

**位置**：`src/components/Dashboard/WeekSummary.tsx:90-95`

```typescript
const refreshData = useCallback(() => {
  refreshEntries();
  setWeekStats(calculateWeeklyStats());
  setEntries(getWeekEntries());
}, [refreshEntries]);
```

**问题**：`refreshEntries()` 可能是异步操作，但没有等待

**验证**：
- 在函数开头添加 `console.log('refreshData called')`
- 在 `refreshEntries()` 后添加 `console.log('after refreshEntries')`
- 在 `setWeekStats` 后添加 `console.log('weekStats:', calculateWeeklyStats())`

#### 检查点 2：calculateWeeklyStats() 返回的数据

**位置**：`src/lib/queries.ts`

**验证**：
```typescript
const stats = calculateWeeklyStats();
console.log('WeekStats:', stats);
console.log('Totals:', stats.totals);
console.log('DailyStats:', stats.dailyStats);
```

**期望**：
- `totals` 应该有数据
- `dailyStats` 应该有 7 天的数据

#### 检查点 3：getWeekEntries() 返回的数据

**位置**：`src/lib/queries.ts`

**验证**：
```typescript
const entries = getWeekEntries();
console.log('WeekEntries:', entries);
console.log('Entries count:', entries.length);
```

**期望**：
- 应该有记录数组
- 长度应该 > 0

#### 检查点 4：localStorage 数据

**验证**：
```typescript
const stored = localStorage.getItem('lifebalance_time_entries');
console.log('LocalStorage entries:', stored);
const parsed = JSON.parse(stored || '[]');
console.log('Parsed entries:', parsed);
console.log('Entries count:', parsed.length);
```

**期望**：
- localStorage 应该有数据
- 解析后的数组长度应该 > 0

---

### 2. 实施修复

根据诊断结果选择修复方案：

#### 方案 A：等待 refreshEntries 完成

**如果**：`refreshEntries()` 是异步操作

**修复**：
```typescript
const refreshData = useCallback(async () => {
  await refreshEntries();  // 等待刷新完成
  setWeekStats(calculateWeeklyStats());
  setEntries(getWeekEntries());
}, [refreshEntries]);
```

#### 方案 B：修复数据查询逻辑

**如果**：`calculateWeeklyStats()` 或 `getWeekEntries()` 返回空

**修复**：
- 检查日期过滤逻辑
- 检查 store 数据是否正确加载
- 检查数据格式是否匹配

#### 方案 C：添加强制刷新机制

**如果**：React 状态更新有问题

**修复**：
```typescript
const refreshData = useCallback(() => {
  refreshEntries();
  // 强制重新计算
  setWeekStats({ ...calculateWeeklyStats() });
  setEntries([...getWeekEntries()]);
}, [refreshEntries]);
```

---

### 3. 测试验证

**测试场景**：
1. **录入后立即显示**
   - 录入一条记录（任意分类，任意时长）
   - 立即切换到"本周"标签
   - 验证：数据立即显示 ✅

2. **刷新按钮**
   - 点击刷新按钮
   - 验证：数据立即更新 ✅

3. **多次录入**
   - 录入 5 条记录（不同天）
   - 验证：本周统计准确显示 ✅

4. **数据准确**
   - 检查本周累计时长
   - 检查日均值
   - 验证：数据与录入一致 ✅

---

## ✅ 完成标准

- [ ] 录入数据后，"本周"标签页立即显示
- [ ] 点击刷新按钮数据立即更新
- [ ] 不再显示"本周还没有任何记录"（除非真的没有数据）
- [ ] 本周统计数据准确
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

---

## ⚠️ 注意事项

1. **不要破坏现有功能**
   - 保持定时刷新（每10秒）
   - 保持 storage 事件监听
   - 保持手动刷新按钮

2. **先诊断，后修复**
   - 添加日志验证数据
   - 定位问题根源
   - 再实施修复

3. **测试验证**
   - 修复后必须测试所有场景
   - 确保数据准确

---

## 📊 输出要求

**必须输出**：
1. **问题诊断结果**：
   - 问题根源是什么？
   - 为什么会出现这个问题？

2. **修复方案**：
   - 使用了哪个方案？
   - 为什么选择这个方案？

3. **测试结果**：
   - 所有测试场景是否通过？
   - 有没有发现问题？

4. **代码变更**：
   - 修改了哪些文件？
   - 具体的代码变更

输出到：`BUGFIX_WEEK_SUMMARY_REPORT.md`

---

## ⏱️ 时间估计

1-2 小时

开始吧！
