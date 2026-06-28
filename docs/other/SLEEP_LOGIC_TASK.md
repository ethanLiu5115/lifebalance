# 需求实现：睡眠归属逻辑重构

**任务来源**：Product Owner 需求反馈 #24
**优先级**：🔴 P0（核心逻辑不合理）
**类型**：需求变更（非 Bug 修复）
**分配给**：待定 SubAgent
**预计时间**：1-2 小时

---

## 📋 需求概述

### 当前问题

**现有逻辑**：
- 凌晨 0-6 点的睡眠归属到"昨天"
- 导致用户凌晨 1:00-2:00 的睡眠在"今天"看不到

**用户反馈**：
> "界面应该显示的是做完到今天睡的总时长，而不是分清楚昨天今天之类的"
> "页面展示的当天的前一天 19:00 开始的睡眠，就应该算在后一天也就是当天了"

### 期望逻辑

**新规则**：
- 昨天 19:00 之后的睡眠 → 都算在"今天"
- 今天 19:00 之后的睡眠 → 算在"明天"
- 睡眠归属以"19:00"为分界线，而非"0:00"

**推荐实现方案**（简单方案）：
- 取消所有睡眠归属逻辑
- 今天录入的睡眠 → 直接显示在今天的睡眠里
- 最简单、最直观、最易维护

---

## 🔧 任务步骤

### 步骤 1：分析当前实现

**需要检查的文件**：
1. `src/lib/queries.ts`
   - `getSleepDate()` 函数（需要删除）
   - `getTodayEntries()` 中的睡眠归属逻辑
   - `getWeekEntries()` 中的睡眠归属逻辑
   - `calculateWeeklyStats()` 中的睡眠归属逻辑

2. `src/components/Dashboard/TodaySummary.tsx`
   - 今日看板的睡眠显示逻辑

3. `src/components/Dashboard/WeekSummary.tsx`
   - 本周看板的睡眠显示逻辑

4. `src/types/index.ts`
   - 与睡眠相关的类型定义

---

### 步骤 2：移除睡眠归属逻辑

**具体操作**：

**1. 删除 `getSleepDate()` 函数**
```typescript
// 删除这个函数
export const getSleepDate = (sleepStartTime: string): string => {
  const hour = parseISO(sleepStartTime).getHours()
  if (hour < 6) {
    // 凌晨 0-6 点的睡眠归属到前一天
    const sleepDate = new Date(sleepStartTime)
    sleepDate.setDate(sleepDate.getDate() - 1)
    return format(sleepDate, 'yyyy-MM-dd')
  }
  return format(new Date(sleepStartTime), 'yyyy-MM-dd')
}
```

**2. 修改 `getTodayEntries()`**
```typescript
// 修改前
let entryDate = entry.startTime.split('T')[0]
// 睡眠归属:凌晨0-6点归属到前一天
if (entry.category === 'sleep') {
  entryDate = getSleepDate(entry.startTime)
}

// 修改后
const entryDate = entry.startTime.split('T')[0]
// 睡眠直接按录入时间归属，不做特殊处理
```

**3. 修改 `getWeekEntries()`**
```typescript
// 同样移除睡眠归属逻辑
const entryDate = entry.startTime.split('T')[0]
```

**4. 修改 `calculateWeeklyStats()`**
- 移除所有睡眠归属相关代码

---

### 步骤 3：验证修改

**测试场景**：

1. **录入今天的睡眠**
   - 录入睡眠 1:00-2:00（凌晨）
   - 今日看板应该显示这条记录 ✅
   - 应该归属于今天，而不是昨天

2. **录入今天的睡眠**
   - 录入睡眠 10:00-11:00（白天）
   - 今日看板应该显示 ✅

3. **本周统计**
   - 查看本周看板的睡眠统计
   - 应该包含今天录入的所有睡眠

4. **数据准确性**
   - 检查今日看板的睡眠时长统计
   - 应该等于今天录入的所有睡眠的总和

---

### 步骤 4：质量保证

- [ ] 搜索代码中所有 `getSleepDate` 的调用
- [ ] 确保所有调用都已移除或替换
- [ ] 运行 `npm run lint`，确保 0 errors
- [ ] 运行 `npm run build`，确保构建成功
- [ ] 无 console.log 残留

---

### 步骤 5：输出实现报告

创建 `SLEEP_LOGIC_REFACTOR_REPORT.md`，包含：
- 需求描述
- 修改前的逻辑
- 修改后的逻辑
- 修改的文件列表
- 验证结果

---

## 📚 参考文档

- **需求文档**：`SLEEP_LOGIC_REFACTOR.md`
- **用户反馈**：`USER_FEEDBACK.md`（反馈 #24）
- **数据层查询**：`src/lib/queries.ts`
- **今日看板**：`src/components/Dashboard/TodaySummary.tsx`
- **本周看板**：`src/components/Dashboard/WeekSummary.tsx`

---

## ⚠️ 重要提示

### 1. 完全移除睡眠归属逻辑

**必须删除**：
- ✅ `getSleepDate()` 函数
- ✅ 所有调用 `getSleepDate()` 的地方
- ✅ 相关的注释和文档
- ✅ 类型定义中的睡眠归属相关字段（如有）

**不能保留任何睡眠归属逻辑**

---

### 2. 保持功能完整性

**必须保留**：
- ✅ 睡眠数据录入功能
- ✅ 睡眠时长统计
- ✅ 睡眠时间轴显示
- ✅ 睡眠删除功能
- ✅ 其他类别的所有功能

**只修改睡眠的归属逻辑，不改变任何其他功能**

---

### 3. 充分测试

**必须测试的场景**：
- 录入凌晨睡眠（1:00-2:00）→ 显示在今天
- 录入白天睡眠（10:00-11:00）→ 显示在今天
- 查看本周统计 → 睡眠数据正确
- 查看时间轴 → 睡眠记录正确显示

---

### 4. 搜索关键词

在修改前，先全局搜索以下关键词，确保找到所有相关代码：
- `getSleepDate`
- `sleepDate`
- `归属`
- `睡眠归属`
- `hour < 6`
- `凌晨`

---

## ✅ 完成标准

- [ ] 分析了当前睡眠归属逻辑的实现
- [ ] 删除了 `getSleepDate()` 函数
- [ ] 移除了所有睡眠归属的调用
- [ ] 今天录入的睡眠都显示在今天的睡眠里
- [ ] 页面展示符合"昨天 19:00 之后到今天 19:00"的概念
- [ ] ESLint 通过（0 errors）
- [ ] TypeScript 构建成功（0 errors）
- [ ] 输出了 `SLEEP_LOGIC_REFACTOR_REPORT.md`

---

## 📊 预计影响

**代码行数**：
- 删除 `getSleepDate()` 函数：约 -20 行
- 移除归属逻辑调用：约 -10 行
- 净变化：约 -30 行

**功能影响**：
- 睡眠显示更直观
- 不再有"归属错误"的困惑
- 完全符合用户直觉

---

*文档版本*：v0.1
*创建时间*：2026-06-25
*状态*：待分配 SubAgent
