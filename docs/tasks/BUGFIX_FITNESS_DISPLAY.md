# Bug 修复任务 - 健身目标显示与记录逻辑问题

**创建时间**：2026-06-28  
**创建人**：TL（Claude）  
**优先级**：🔴 High  
**状态**：待分配

---

## 🐛 问题描述

用户反馈两个与健身相关的问题：

### 问题 1：硬编码健身目标

**现象**：
- 健身卡片显示 ❌ 0/7 次，未完成
- 但目标设置明明是每周5次

**根本原因**：
- `goalEngine.ts:128` 硬编码返回 `1`（次/天）
- `WeekSummary.tsx:81` 使用 `getDailyTarget(today, 'fitness') * 7`，导致 `1 * 7 = 7` 次/周

**预期效果**：
- 本周目标应该是 5次/周（从用户设置读取）
- 今日目标应该是 1次/天（Math.round(5/7) = 1）

---

### 问题 2：健身显示"时间"而不是"次数"

**现象**：
1. **今日数据卡片**：显示"目标30分钟"（应该是"目标1次"）
2. **本周数据卡片**：显示"日均XX分钟"（应该是"本周X次"）

**根本原因**：
- 健身相关的显示逻辑没有完全切换到"次数模式"
- 部分 UI 仍然使用时间单位（分钟）而不是次数

**预期效果**：
- ✅ 健身只记录次数，不记录时间
- ✅ 今日卡片：显示"目标1次"（而不是"30分钟"）
- ✅ 本周卡片：显示"本周0次 / 5次"（而不是"日均XX分钟"）

---

## 📋 修复内容

### 1. 修复硬编码问题（src/lib/goalEngine.ts）

**位置**：getProgressiveTargetForDate 函数（第124-144行）

**修改前**：
```typescript
function getProgressiveTargetForDate(_date: string, category: 'job' | 'sleep' | 'fitness'): number {
  if (category !== 'job') {
    // 非求职类目标暂时返回默认值
    // 睡眠默认 300 分钟（5小时），健身默认 1 次
    return category === 'sleep' ? 300 : 1;  // ❌ 硬编码
  }
  // ...
}
```

**修改后**：
```typescript
function getProgressiveTargetForDate(_date: string, category: 'job' | 'sleep' | 'fitness'): number {
  if (category !== 'job') {
    // 非求职类目标从用户设置中读取
    const settings = UserSettingsStorage.get();

    if (category === 'sleep') {
      return settings.sleepTarget; // 睡眠目标（分钟）
    } else if (category === 'fitness') {
      // 健身目标：用户设置的是每周次数，转换为每天次数
      return Math.round(settings.fitnessTargetPerWeek / 7);
    }

    return 0;
  }
  // ...
}
```

---

### 2. 修复周目标显示（src/components/Dashboard/WeekSummary.tsx）

**修复1**：第82行，健身周目标直接从用户设置读取

**修改前**：
```typescript
{
  id: 'fitness',
  label: '健身',
  icon: '🏋️',
  color: 'bg-orange-500',
  target: getDailyTarget(today, 'fitness') * 7,  // ❌ 导致 1 * 7 = 7次
},
```

**修改后**：
```typescript
{
  id: 'fitness',
  label: '健身',
  icon: '🏋️',
  color: 'bg-orange-500',
  target: UserSettingsStorage.get().fitnessTargetPerWeek, // ✅ 直接读取每周目标5次
},
```

**修复2**：第152-154行，删除未使用变量 + 添加睡眠达标天数

**修改前**：
```typescript
// 计算健身达标天数
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
const fitnessWeeklyTarget = getDailyTarget(today, 'fitness');  // ❌ 未使用

// ❌ sleepGoalMetDays 未定义
<p className="text-xl font-bold text-gray-900">{sleepGoalMetDays} / 7 天</p>
```

**修改后**：
```typescript
// 计算健身达标天数
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
// 计算睡眠达标天数
const sleepGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.sleep).length;

// ✅ 变量已定义
<p className="text-xl font-bold text-gray-900">{sleepGoalMetDays} / 7 天</p>
```

---

### 3. 修复健身卡片显示（本周数据）

**位置**：第220-278行，健身卡片显示逻辑

**问题**：
- ❌ 仍然显示"日均 XX 分钟"（在第276行）
- ✅ 但健身应该显示"本周 X 次"，而不是"日均"

**修改要求**：
```typescript
<div className="text-right">
  <p className="font-semibold text-gray-900">{displayActual}</p>
  {/* ✅ 健身不显示"日均"，其他分类显示 */}
  {category.id !== 'fitness' && (
    <p className="text-xs text-gray-500">日均 {formatDuration(dailyAvg)}</p>
  )}
</div>
```

---

### 4. 确认今日健身卡片显示

**位置**：第243-348行

**需要检查**：
- ✅ 健身已经使用了 `category.unit === 'count'`
- ✅ 已经显示"目标: X次"
- ⚠️ 需要确认是否还有其他地方显示"分钟"

---

## ✅ 验收标准

### 硬编码修复验证

1. **目标设置**：用户设置健身目标为 5次/周
2. **getDailyTarget**：返回 `Math.round(5/7) = 1` 次/天
3. **WeekSummary**：显示"0次 / 5次"（周目标）
4. **TodaySummary**：显示"0次 / 1次"（日目标）

### 显示修复验证

**今日数据（TodaySummary）**：
- ✅ 健身卡片标题：`🏋️ 健身`
- ✅ 实际值：`0次`
- ✅ 目标值：`1次`（而不是"30分钟"）
- ✅ 状态：`❌ 0/1次，未完成`

**本周数据（WeekSummary）**：
- ✅ 健身卡片实际值：`0次`
- ✅ 健身卡片目标值：`5次`（而不是"7次"）
- ✅ 健身卡片不显示"日均 XX 分钟"
- ✅ 达标情况：`0 / 7 天`

---

## 📊 测试步骤

### 手动测试

1. **设置健身目标**：
   - 进入"目标设置"页面
   - 健身目标设置为 **5次/周**
   - 保存设置

2. **验证今日数据**：
   - 进入"今日"标签页
   - 检查健身卡片显示：
     - ✅ 显示"0次 / 1次"
     - ✅ 不显示"30分钟"
     - ✅ 状态：❌

3. **验证本周数据**：
   - 进入"本周"标签页
   - 检查健身卡片显示：
     - ✅ 显示"0次 / 5次"
     - ✅ 不显示"7次"
     - ✅ 不显示"日均 XX 分钟"
     - ✅ 达标情况：0 / 7 天

---

## 🔧 相关文件

- `src/lib/goalEngine.ts` - 目标计算引擎
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据汇总
- `src/components/Dashboard/TodaySummary.tsx` - 今日数据汇总
- `src/components/GoalConfig/GoalConfig.tsx` - 目标配置组件
- `src/components/TimeTracker/QuickLogModal.tsx` - 快速录入 Modal
- `src/types/index.ts` - 类型定义（UserSettings）
- `src/lib/storage.ts` - 数据存储（UserSettingsStorage）

---

**分配给**：待定  
**预计完成时间**：待定  
**验收人**：TL（Claude）
