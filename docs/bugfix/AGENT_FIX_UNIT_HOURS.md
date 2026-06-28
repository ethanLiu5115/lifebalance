# Agent Fix-Unit - 统一目标单位为小时

## 🎯 任务目标
将求职、睡眠、分析时间上限的单位从"分钟"统一改为"小时"，步长 0.5 小时。

## 📋 前置条件
- ✅ Sprint 2+ 所有功能已完成

## 📚 参考文档
1. **用户反馈**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/prd/USER_FEEDBACK.md（反馈 #38）

## 🔨 核心任务

### 1. 修改目标设置页面（GoalConfig）

**文件**：`src/components/GoalConfig/GoalConfig.tsx`

**变更**：
- 求职目标：从"分钟"改为"小时"，步长 0.5
- 睡眠目标：从"分钟"改为"小时"，步长 0.5
- 分析时间上限：从"分钟"改为"小时"，步长 0.5

**输入框示例**：
```
求职目标： [2] 小时/天  (步长 0.5)
睡眠目标： [5] 小时/天  (步长 0.5)
分析上限： [1] 小时/天  (步长 0.5)
```

**存储**：
- 内部仍以"分钟"存储（避免破坏现有数据）
- 显示时转换为"小时"
- 输入时从"小时"转换为"分钟"

### 2. 修改今日和本周页面显示

**文件**：
- `src/components/Dashboard/TodaySummary.tsx`
- `src/components/Dashboard/WeekSummary.tsx`

**变更**：
- 统一显示"小时"为单位
- 自动转换：分钟 ÷ 60 = 小时
- 保留 1 位小数（如 1.5 小时）

**显示示例**：
```
求职目标：2 小时/天
今日实际：1.5 小时
```

### 3. 移除硬编码单位转换

**搜索并修复**：
```bash
grep -rn "÷60\|/60\|分钟.*小时" src/ --include="*.tsx" --include="*.ts"
```

**改为统一使用工具函数**：
```typescript
function minutesToHours(minutes: number): number {
  return Math.round(minutes / 60 * 10) / 10;  // 保留 1 位小数
}

function hoursToMinutes(hours: number): number {
  return Math.round(hours * 60);
}
```

### 4. 修改 getDailyTarget() 返回值

**当前**：返回分钟数

**修改**：返回小时数（但内部仍以分钟存储）

**或者**：保持返回分钟数，只在显示时转换

**推荐**：保持返回分钟数（不破坏现有逻辑），只在 UI 层转换

## 完成标准

- [ ] 目标设置页面使用"小时"为单位
- [ ] 步长为 0.5 小时
- [ ] 今日/本周页面统一显示"小时"
- [ ] 移除硬编码的单位转换
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

## 输出

输出报告到：`FIX_UNIT_HOURS_REPORT.md`

## 时间估计

2-3 小时

开始吧！
