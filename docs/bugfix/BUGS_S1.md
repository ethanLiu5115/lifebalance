# LifeBalance Sprint 1 Bug 报告

**生成时间**: 2026-06-25
**版本**: Sprint 1 MVP
**测试人员**: Agent 4 (QA-Agent)

---

## Bug 列表

### 🟠 P1 - 睡眠归属逻辑未在数据查询中生效

**Bug ID**: BUG-001
**优先级**: 🟠 P1（严重影响功能正确性）

#### 描述
睡眠记录按自然日归属的规则仅在 `getSleepDate()` 函数中实现，但该函数**从未被实际调用**来分配睡眠记录到正确的日期。`getTodayEntries()` 和 `calculateDailyStats()` 直接使用 `startTime` 的日期，导致凌晨 0-6 点的睡眠被错误统计到当天而非前一天。

#### 复现步骤
1. 在凌晨 1:00 添加一条睡眠记录（时长 5 小时）
2. 查看今日数据看板
3. 预期：睡眠时长计入昨天的统计
4. 实际：睡眠时长计入今天（06-25）的统计，昨天的统计未更新

#### 代码问题
- `getTodayEntries()` (queries.ts:30-38) 使用 `format(parseISO(entry.startTime), 'yyyy-MM-dd')` 直接判断日期
- `calculateDailyStats()` (queries.ts:110-139) 同样直接使用 entry.startTime 的日期
- `getSleepDate()` 和 `assignSleepEntry()` 函数已定义但**未被使用**

#### 影响范围
- 今日数据看板的睡眠时长统计错误
- 本周数据看板的睡眠统计错误
- 睡眠达标判断错误

#### 修复建议
方案 A（推荐）：
1. 在 `getTodayEntries()` 中增加睡眠归属逻辑
2. 创建 `getTodayEntriesWithSleepAssignment()` 函数
3. 更新 `calculateDailyStats()` 和 `calculateWeeklyStats()` 使用新函数

方案 B（数据层修正）：
1. 在 `TimeEntryStorage.add()` 时直接计算并修正睡眠记录的日期归属
2. 或者在查询时对 sleep 类别的记录进行特殊处理

#### 参考实现
```typescript
// 需要修改 getTodayEntries 或创建新函数
export function getTodayEntries(date?: string): TimeEntry[] {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd');
  const entries = TimeEntryStorage.getAll();

  return entries.filter((entry) => {
    let entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd');

    // 睡眠记录需要特殊处理
    if (entry.category === 'sleep') {
      entryDate = getSleepDate(entry.startTime);
    }

    return entryDate === targetDate;
  });
}
```

---

### 🔴 P0 - 快速补录允许零时长和负时长记录

**Bug ID**: BUG-002
**优先级**: 🔴 P0（数据完整性风险）

#### 描述
快速补录功能（QuickLogModal）的数据验证不严格，存在以下问题：
1. 停止计时时只检查 `duration < 1` 分钟不保存，但手动补录可以创建 `duration = 0` 的记录
2. 结束时间早于开始时间时显示错误，但仍可保存（检查逻辑不完整）

#### 复现步骤
**场景 1：零时长记录**
1. 点击任意分类的"补录"按钮
2. 设置开始时间和结束时间相同（如 09:00 - 09:00）
3. 时长显示为 0 分钟
4. 保存成功（验证只检查 `<= 0` 但在某些情况下可能绕过）

**场景 2：负时长记录**
1. 补录时设置开始时间 10:00，结束时间 09:00
2. 显示"结束时间必须晚于开始时间"错误
3. 但如果绕过前端验证直接操作 LocalStorage，可以创建负时长记录

#### 代码问题
QuickLogModal.tsx:
- 第 91 行：`if (duration <= 0)` - 应该为 `if (duration < 1)` 保持与计时器一致
- 第 48-50 行：设置错误但不阻止保存
- 没有后端验证（storage.ts 的 isValidTimeEntry 只检查 `duration >= 0`）

#### 影响范围
- 数据完整性：零时长或负时长记录会污染统计数据
- 数据看板显示异常

#### 修复建议
1. QuickLogModal.tsx 第 91 行改为 `if (duration < 1)`
2. 增加提交时的二次验证，确保 duration >= 1
3. storage.ts 的验证改为 `e.duration >= 1`
4. 考虑在 storage 层增加业务规则验证

---

### 🟠 P1 - 健身目标统计逻辑错误

**Bug ID**: BUG-003
**优先级**: 🟠 P1（统计数据不准确）

#### 描述
健身目标的统计逻辑存在错误：
1. `calculateDailyStats()` 中，健身时长是累加 `duration`（分钟），但 PRD 规定健身目标以"次数"为单位（每周 5 次）
2. `updateDailyGoal()` (queries.ts:411) 使用 `stats.breakdown.fitness / 1` 来计算次数，这个逻辑毫无意义

#### 复现步骤
1. 添加一条 60 分钟的健身记录
2. 查看今日数据看板
3. 预期：健身次数 = 1 次
4. 实际：`actualFitness = stats.breakdown.fitness / 1 = 60`，被误计为 60 次

#### 代码问题
- queries.ts:411: `goal.actualFitness = stats.breakdown.fitness / 1;` - 除法 1 没有意义
- TimeTracker.tsx:65 - fitness target 设置为 30（分钟），应该是 1（次）

#### 影响范围
- 健身达标判断完全错误
- 本周健身完成率计算错误
- 健身降级规则无法正确触发

#### 修复建议
```typescript
// 1. 修改 calculateDailyStats 统计健身次数
entries.forEach((entry) => {
  breakdown[entry.category] += entry.duration;
  if (entry.category === 'fitness') {
    fitnessCount++; // 增加次数统计
  }
});

// 2. 修改 DailyStats 接口增加 fitnessCount
interface DailyStats {
  // ...
  fitnessCount: number; // 新增
}

// 3. 修改 updateDailyGoal 使用正确的次数
goal.actualFitness = stats.fitnessCount;
```

---

### 🟡 P2 - 本周数据中健身完成率计算错误

**Bug ID**: BUG-004
**优先级**: 🟡 P2（统计数据不准确）

#### 描述
`calculateWeeklyStats()` 中的健身完成率计算存在逻辑错误：
1. 第 222-228 行：`fitnessDaysWithGoal` 筛选条件使用 `d.breakdown.fitness > 0`，但这检查的是时长而非次数
2. 应该检查当天是否有健身记录（次数 > 0）

#### 复现步骤
1. 本周第一天添加 60 分钟健身记录
2. 查看本周数据
3. 健身完成率应该基于是否有健身行为，而不是时长

#### 代码问题
queries.ts:222-228:
```typescript
const fitnessDaysWithGoal = dailyStats.filter((d) => {
  const goal = DailyGoalStorage.getByDate(d.date);
  return goal && goal.fitnessTarget > 0;
});
```
应该增加检查：`d.breakdown.fitness > 0`

#### 修复建议
```typescript
const fitnessDaysWithGoal = dailyStats.filter((d) => {
  const goal = DailyGoalStorage.getByDate(d.date);
  return goal && goal.fitnessTarget > 0 && d.breakdown.fitness > 0;
});
```

---

### 🟡 P2 - 快速补录 Modal 的日期选择器未禁用未来日期

**Bug ID**: BUG-005
**优先级**: 🟡 P2（用户体验问题）

#### 描述
QuickLogModal 的日期选择器虽然设置了 `max={format(new Date(), 'yyyy-MM-dd')}`，但浏览器兼容性不佳，部分浏览器可能仍允许选择未来日期。

#### 代码位置
QuickLogModal.tsx:143:
```tsx
<input
  type="date"
  value={date}
  onChange={(e) => setDate(e.target.value)}
  max={format(new Date(), 'yyyy-MM-dd')}  // 仅部分浏览器支持
/>
```

#### 修复建议
增加 JavaScript 级别的验证：
```typescript
const today = format(new Date(), 'yyyy-MM-dd');
const isFutureDate = date > today;

if (isFutureDate) {
  newErrors.date = '不能选择未来日期';
}
```

---

### 🟡 P2 - 时间轴视图的日期过滤使用本地时间而非 UTC

**Bug ID**: BUG-006
**优先级**: 🟡 P2（跨时区问题）

#### 描述
TimelineView (第 83-86 行) 使用本地时间过滤"今天"的记录，但如果用户在时区边缘（如 UTC-12），可能会导致日期计算偏差。

```typescript
const entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd');
const today = format(new Date(), 'yyyy-MM-dd');
```

#### 问题分析
- `entry.startTime` 是 ISO 8601 格式（UTC）
- `parseISO()` 会解析为 UTC 时间
- `format()` 会使用本地时区格式化
- 如果用户在不同时区访问，可能导致日期判断错误

#### 修复建议
使用统一的日期比较逻辑，或使用 `startOfDay()` 和 `endOfDay()`：
```typescript
import { startOfDay, endOfDay, parseISO } from 'date-fns';

const entryStart = parseISO(entry.startTime);
const todayStart = startOfDay(new Date());
const todayEnd = endOfDay(new Date());

return entryStart >= todayStart && entryStart <= todayEnd;
```

---

### 🟡 P2 - 删除记录后刷新延迟可能导致竞态条件

**Bug ID**: BUG-007
**优先级**: 🟡 P2（潜在 UI 问题）

#### 描述
TimelineView 的删除操作使用 `setTimeout` 延迟刷新（第 101-103 行），但如果用户快速连续删除多条记录，可能导致状态不一致。

```typescript
const handleDelete = (id: string) => {
  if (window.confirm('确定要删除这条记录吗？')) {
    deleteEntry(id);
    setTimeout(() => {
      refreshEntries();
    }, 100);
  }
};
```

#### 修复建议
删除后立即刷新，或使用 Zustand 的订阅机制自动同步：
```typescript
const handleDelete = (id: string) => {
  if (window.confirm('确定要删除这条记录吗？')) {
    deleteEntry(id);
    refreshEntries(); // 立即刷新
  }
};
```

---

### 🔵 P3 - 移动端触摸目标偏小

**Bug ID**: BUG-008
**优先级**: 🔵 P3（移动端体验）

#### 描述
部分按钮的触摸区域可能小于移动端推荐的最小值（44x44px）。

- TimelineView 的删除按钮使用 `size="sm"`
- 快速补录 Modal 的按钮虽然可点击，但间距较小

#### 代码位置
TimelineView.tsx:158-163:
```tsx
<Button
  variant="danger"
  size="sm"
  onClick={() => handleDelete(entry.id)}
  className="ml-2"
>
  删除
</Button>
```

#### 修复建议
为删除按钮增加最小尺寸：
```tsx
className="ml-2 min-h-[44px] px-4"
```

---

### 🔵 P3 - 缺少空状态插画

**Bug ID**: BUG-009
**优先级**: 🔵 P3（UI 优化）

#### 描述
空数据状态只有文本提示，缺少视觉引导。建议添加 SVG 插画提升用户体验。

#### 修复建议
为以下空状态添加插画：
1. 今日无记录（TodaySummary.tsx:232-241）
2. 本周无记录（WeekSummary.tsx:284-293）
3. 时间轴无记录（TimelineView.tsx:107-118）

---

### 🔵 P3 - 缺少键盘导航支持

**Bug ID**: BUG-010
**优先级**: 🔵 P3（可访问性）

#### 描述
Modal 组件缺少键盘导航支持：
- ESC 关闭功能已实现（Modal.tsx）
- 但焦点陷阱（Focus Trap）未实现
- Tab 键可以聚焦到 Modal 外的元素

#### 修复建议
在 Modal 组件中实现焦点陷阱：
```typescript
useEffect(() => {
  if (!isOpen) return;

  const focusableElements = modalRef.current?.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  const firstElement = focusableElements?.[0] as HTMLElement;
  const lastElement = focusableElements?.[focusableElements.length - 1] as HTMLElement;

  firstElement?.focus();

  const handleTab = (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault();
      lastElement?.focus();
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault();
      firstElement?.focus();
    }
  };

  document.addEventListener('keydown', handleTab);
  return () => document.removeEventListener('keydown', handleTab);
}, [isOpen]);
```

---

## Bug 统计

| 优先级 | 数量 | Bug ID |
|--------|------|--------|
| 🔴 P0  | 1    | BUG-002 |
| 🟠 P1  | 2    | BUG-001, BUG-003 |
| 🟡 P2  | 4    | BUG-004, BUG-005, BUG-006, BUG-007 |
| 🔵 P3  | 3    | BUG-008, BUG-009, BUG-010 |
| **总计** | **10** | - |

---

## 关键问题总结

### 必须修复（P0/P1）

1. **睡眠归属逻辑未生效**（BUG-001）：导致睡眠统计数据完全错误
2. **允许创建零时长记录**（BUG-002）：数据完整性风险
3. **健身统计逻辑错误**（BUG-003）：健身达标判断完全失效

### 建议修复（P2）

4. **本周健身完成率计算**（BUG-004）
5. **日期选择器验证不足**（BUG-005）
6. **时区处理不完善**（BUG-006）
7. **删除操作刷新延迟**（BUG-007）

### 优化项（P3）

8. **移动端触摸目标**（BUG-008）
9. **空状态插画**（BUG-009）
10. **键盘导航支持**（BUG-010）

---

*报告生成时间：2026-06-25*
*下次更新：P0/P1 Bug 修复后*
