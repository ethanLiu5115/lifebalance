# Agent BUG-FITNESS-1 任务：修复硬编码 + 周目标读取

**创建时间**：2026-06-28  
**TL**：Claude  
**优先级**：🔴 High  
**预计时间**：30 分钟

---

## 🎯 任务目标

修复健身目标的硬编码问题，确保从用户设置读取正确的周目标（5次/周）。

---

## 📋 具体工作

### 1. 修复 src/lib/goalEngine.ts

**位置**：getProgressiveTargetForDate 函数（第124-144行）

**修改要求**：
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

  const config = ProgressiveGoalStorage.get();
  if (!config) {
    return 120; // 默认 2 小时
  }

  return config.currentJobTarget;
}
```

**关键改动**：
- ✅ 删除硬编码 `return category === 'sleep' ? 300 : 1;`
- ✅ 改为从 `UserSettingsStorage.get()` 读取
- ✅ 睡眠：返回 `settings.sleepTarget`（分钟）
- ✅ 健身：返回 `Math.round(settings.fitnessTargetPerWeek / 7)`（次/天）

---

### 2. 修复 src/components/Dashboard/WeekSummary.tsx

**修复1**：第82行，健身周目标直接从用户设置读取

**修改前**：
```typescript
{
  id: 'fitness',
  label: '健身',
  icon: '🏋️',
  color: 'bg-orange-500',
  target: getDailyTarget(today, 'fitness') * 7,  // ❌ 1 * 7 = 7次
},
```

**修改后**：
```typescript
{
  id: 'fitness',
  label: '健身',
  icon: '🏋️',
  color: 'bg-orange-500',
  target: UserSettingsStorage.get().fitnessTargetPerWeek, // ✅ 直接读取5次
},
```

**修复2**：导入 UserSettingsStorage

**在文件顶部添加**：
```typescript
import { UserSettingsStorage } from '../../lib/storage';
```

**修复3**：第152-154行，删除未使用变量 + 添加睡眠达标天数

**修改前**：
```typescript
// 计算健身达标天数
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
const fitnessWeeklyTarget = getDailyTarget(today, 'fitness');  // ❌ 未使用

// ❌ sleepGoalMetDays 未定义导致编译错误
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

## ✅ 验收标准

### 功能验证

1. **用户设置健身目标为 5次/周**
2. **getDailyTarget 计算**：
   ```typescript
   getDailyTarget('2026-06-28', 'fitness') // → Math.round(5/7) = 1
   ```

3. **WeekSummary 显示**：
   - ✅ 健身卡片：`0次 / 5次`
   - ✅ 达标情况：`0 / 7 天`

4. **编译验证**：
   ```bash
   npm run build
   # ✅ 0 errors
   ```

---

## 📊 测试步骤

1. **设置目标**：
   - 进入"目标设置"页面
   - 健身目标设置为 **5次/周**
   - 保存

2. **验证本周数据**：
   - 进入"本周"标签页
   - 检查健身卡片：
     - ✅ 显示"0次 / 5次"（不是"0/7次"）
     - ✅ 达标情况：0 / 7 天

3. **编译测试**：
   ```bash
   npm run build
   # ✅ 构建成功
   ```

---

## 🔧 相关文件

- `src/lib/goalEngine.ts` - 目标计算引擎
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据汇总
- `src/lib/storage.ts` - 数据存储（UserSettingsStorage）

---

**完成后输出文件**：`BUGFITNESS1_OUTPUT.md`
