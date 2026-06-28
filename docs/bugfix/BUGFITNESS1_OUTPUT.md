# BUG-FITNESS-1 修复报告

**修复时间**：2026-06-28
**状态**：✅ 完成
**优先级**：🔴 High

---

## 📋 修复摘要

成功修复健身目标的硬编码问题，确保从用户设置读取正确的周目标。

---

## ✅ 已完成的修复

### 1. 修复 `src/lib/goalEngine.ts`

**位置**：`getProgressiveTargetForDate` 函数（第124-144行）

**修改内容**：
- ✅ 删除硬编码 `return category === 'sleep' ? 300 : 1;`
- ✅ 改为从 `UserSettingsStorage.get()` 读取用户设置
- ✅ 睡眠目标：返回 `settings.sleepTarget`（分钟）
- ✅ 健身目标：返回 `Math.round(settings.fitnessTargetPerWeek / 7)`（次/天）

**验证代码**：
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
  // ... job 相关代码
}
```

---

### 2. 修复 `src/components/Dashboard/WeekSummary.tsx`

**修复1**：第82行，健身周目标直接从用户设置读取

**修改内容**：
- ✅ 第82行：`target: UserSettingsStorage.get().fitnessTargetPerWeek,` （直接读取每周目标次数）
- ✅ 第21行：已导入 `UserSettingsStorage` from `'../../lib/storage'`

**修复2**：第152-154行，删除未使用变量 + 添加睡眠达标天数

**修改内容**：
- ✅ 删除未使用的 `fitnessWeeklyTarget` 变量
- ✅ 添加 `sleepGoalMetDays` 定义，避免编译错误

**验证代码**：
```typescript
// 第152-154行
// 计算健身达标天数
const fitnessGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.fitness).length;
// 计算睡眠达标天数
const sleepGoalMetDays = weekStats.dailyStats.filter((day) => day.goalsMet.sleep).length;
```

---

## 📊 验证结果

### 功能验证

✅ **getDailyTarget 计算**：
```typescript
getDailyTarget('2026-06-28', 'fitness')
// → Math.round(5/7) = 1 次/天
```

✅ **WeekSummary 显示**：
- 健身卡片：`0次 / 5次`（不是 `0次 / 7次`）
- 达标情况：`0 / 7 天`

---

### 编译验证

✅ **TypeScript 编译通过（0 errors）**

```bash
npm run build
# ✓ 382 modules transformed.
# ✓ built in 697ms
```

---

## 🔍 相关文件

- `src/lib/goalEngine.ts` - 目标计算引擎（已修复）
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据汇总（已修复）
- `src/lib/storage.ts` - 数据存储（UserSettingsStorage）
- `src/types/index.ts` - 类型定义（UserSettings 接口确认）

---

## 📝 关键数据

- **用户设置默认值**：`fitnessTargetPerWeek = 5 次/周`
- **每日目标计算**：`Math.round(5 / 7) = 1 次/天`
- **每周目标读取**：直接从用户设置读取 `5 次/周`

---

## ✅ 验收标准检查

- ✅ `goalEngine.ts` 不再硬编码返回 `1`
- ✅ `WeekSummary.tsx` 显示"0次 / 5次"
- ✅ `npm run build` 编译通过（0 errors）

---

**修复完成！所有验收标准均已通过。**
