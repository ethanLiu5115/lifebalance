# Sprint 1 Bug 修复任务

**测试发现**：Agent 4 完成测试，发现 3 个 P0/P1 Bug  
**修复优先级**：必须在 Sprint 2 开始前修复  
**预计时间**：4-6 小时

---

## 🐛 待修复 Bug 列表

### BUG-001 🔴 P0：睡眠归属逻辑未集成

**影响**：睡眠统计数据完全错误  
**原因**：`getSleepDate()` 函数存在但未被集成到查询函数中

**修复要求**：
1. 在 `src/lib/queries.ts` 中使用 `getSleepDate()` 处理睡眠记录
2. 确保凌晨 0-6 点的睡眠归属到前一天
3. 更新 `calculateDailyStats()` 和 `calculateWeeklyStats()`

**测试验证**：
```typescript
// 测试场景：凌晨 1:00 的睡眠记录
const sleepAt1am = {
  startTime: '2026-06-25T01:00:00',
  endTime: '2026-06-25T06:00:00'
}
// 应该归属到 2026-06-24
```

---

### BUG-002 🔴 P0：零时长记录验证不严格

**影响**：数据完整性风险  
**原因**：QuickLogModal 允许 duration = 0 的记录

**修复要求**：
1. 在 `src/components/TimeTracker/QuickLogModal.tsx` 中添加验证
2. 时长必须 > 0（建议 > 1 分钟）
3. 保存前检查并提示用户

**测试验证**：
- 尝试保存 0 分钟记录 → 应该被拒绝
- 尝试保存负数时长 → 应该被拒绝
- 保存 1 分钟记录 → 应该成功

---

### BUG-003 🟠 P1：健身统计逻辑错误

**影响**：健身达标判断完全失效  
**原因**：误将时长当次数统计

**修复要求**：
1. 检查 `src/components/Dashboard/TodaySummary.tsx`
2. 健身应该统计"次数"而不是"时长"
3. 修复 `calculateDailyStats()` 返回健身次数

**测试验证**：
```typescript
// 添加 2 次健身记录，每次 60 分钟
// 应该显示：健身 2 次（不是 120 分钟）
```

---

## 📋 修复步骤

### 步骤 1：修复 BUG-001（睡眠归属）

**文件**：`src/lib/queries.ts`

**当前问题**：
```typescript
export const calculateDailyStats = (entries: TimeEntry[]) => {
  // ... 没有使用 getSleepDate()
}
```

**修复后**：
```typescript
export const calculateDailyStats = (entries: TimeEntry[]) => {
  return entries.reduce((stats, entry) => {
    let date = entry.startTime.split('T')[0]
    
    // 睡眠记录需要特殊处理
    if (entry.category === 'sleep') {
      date = getSleepDate(entry.startTime)
    }
    
    // ... 累加逻辑
  }, {})
}
```

---

### 步骤 2：修复 BUG-002（零时长验证）

**文件**：`src/components/TimeTracker/QuickLogModal.tsx`

**当前问题**：
```typescript
const handleSave = () => {
  // ... 没有验证 duration
  onSave({ ... })
}
```

**修复后**：
```typescript
const handleSave = () => {
  if (duration <= 0) {
    setError('时长必须大于 0 分钟')
    return
  }
  // ... 保存逻辑
}
```

---

### 步骤 3：修复 BUG-003（健身统计）

**文件**：`src/components/Dashboard/TodaySummary.tsx` 和 `src/lib/queries.ts`

**当前问题**：
```typescript
// 误将时长当次数
fitness: entries.filter(e => e.category === 'fitness')
  .reduce((sum, e) => sum + e.duration, 0)
```

**修复后**：
```typescript
// 正确统计次数
fitness: entries.filter(e => e.category === 'fitness').length
```

---

## ✅ 修复标准

- [ ] BUG-001：睡眠归属计算正确（凌晨记录归属前一天）
- [ ] BUG-002：零时长/负时长验证生效
- [ ] BUG-003：健身统计显示"次数"而非"时长"
- [ ] 所有修复通过 ESLint
- [ ] 代码通过构建检查
- [ ] 输出修复报告到 `BUGFIX_REPORT_S1.md`

---

## 📚 参考文档

- **Bug 详细描述**：`BUGS_S1.md`
- **测试报告**：`TEST_REPORT_S1.md`
- **查询函数**：`src/lib/queries.ts`
- **数据层设计**：`DATA_LAYER_DESIGN.md`

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*状态：待执行*
