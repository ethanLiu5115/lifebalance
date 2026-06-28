# Agent Fix-Fitness - 优化健身次数显示

## 🎯 任务目标
修复健身次数的显示逻辑，移除"200%"等蹩脚的百分比显示，改为正向激励。

## 📋 前置条件
- ✅ Sprint 2+ 所有功能已完成

## 📚 参考文档
1. **用户反馈**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/prd/USER_FEEDBACK.md（反馈 #39）

## 🔨 核心任务

### 1. 修改健身进度显示逻辑

**涉及文件**：
- `src/components/GoalProgress/GoalProgress.tsx` - 目标进度展示
- `src/components/Dashboard/WeekSummary.tsx` - 本周数据看板
- 其他显示健身进度的组件

**当前问题**：
- 显示"200%"
- 用户觉得"额外的恶心"

**期望显示**：

| 实际次数 | 目标次数 | 显示 |
|---------|---------|------|
| 0 | 1 | ❌ 未完成 |
| 1 | 1 | ✅ 已完成 / 表现不错 |
| 2 | 1 | 🎉 超额完成 / 表现非常好 |
| 3+ | 1 | 🌟 超级棒 / 超额 many 次 |

**实现方案**：

```typescript
function getFitnessDisplay(actual: number, target: number): {
  status: 'excellent' | 'good' | 'completed' | 'incomplete';
  message: string;
  icon: string;
} {
  if (actual >= target * 2) {
    return {
      status: 'excellent',
      message: `超额完成 ${actual} 次！表现非常出色！`,
      icon: '🌟'
    };
  }
  
  if (actual >= target) {
    return {
      status: 'completed',
      message: '✅ 已完成',
      icon: '✅'
    };
  }
  
  if (actual >= target / 2) {
    return {
      status: 'good',
      message: `${actual}/${target} 次，继续加油`,
      icon: '💪'
    };
  }
  
  return {
    status: 'incomplete',
    message: `${actual}/${target} 次，未完成`,
    icon: '❌'
  };
}
```

### 2. 移除百分比显示

**查找所有健身相关百分比**：
```bash
grep -rn "fitness.*100\|fitness.*200\|fitness.*%" src/ --include="*.tsx"
```

**替换为状态显示**：
- 不要显示百分比
- 改为状态图标 + 文字描述

### 3. 修改 WeekSummary 中的健身进度

**文件**：`src/components/Dashboard/WeekSummary.tsx`

**当前**：
```typescript
// 可能显示 200%
const percentage = (actual / target) * 100;
```

**修改为**：
```typescript
// 使用状态显示
const display = getFitnessDisplay(actual, target);
```

### 4. 修改 GoalProgress 中的健身进度

**文件**：`src/components/GoalProgress/GoalProgress.tsx`

**当前**：
```typescript
// 可能显示百分比
```

**修改为**：
```typescript
// 显示状态
const display = getFitnessDisplay(actual, target);
```

## 完成标准

- [ ] 移除健身的百分比显示（特别是 >100%）
- [ ] 0次：显示"未完成"
- [ ] 1次：显示"✅ 已完成"
- [ ] 2次：显示"🎉 超额完成"
- [ ] 3+次：显示"🌟 超级棒"
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

## 输出

输出报告到：`FIX_FITNESS_DISPLAY_REPORT.md`

## 时间估计

1-2 小时

开始吧！
