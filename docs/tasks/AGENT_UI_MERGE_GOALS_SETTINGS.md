# Agent UI-1 - 合并"目标"和"设置"标签页

## 🎯 任务目标

将底部导航的"目标"和"设置"两个标签页合并为一个"目标&设置"页面。

## 📋 前置条件

- ✅ Sprint 1 & 2 所有功能已完成
- ✅ GoalConfig 和 SettingsPage 组件已存在

## 📚 参考文档

1. **用户反馈**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/prd/USER_FEEDBACK.md（反馈 #28）
2. **任务计划**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/tasks/TASK_SPRINT2_PLUS.md

## 🔨 核心任务

### 1. 创建合并页面

**创建文件**：`src/components/Settings/GoalSettingsPage.tsx`

**功能**：
- 整合 GoalConfig 的所有功能（目标配置）
- 整合 SettingsPage 的所有功能（设置）
- 使用 Tab 或 Section 区分"目标"和"设置"

**UI 设计**：
```
┌─────────────────────────────┐
│ 目标 & 设置                  │
├─────────────────────────────┤
│ [目标] [设置]                │  ← Tab 切换
├─────────────────────────────┤
│ 目标内容：                   │
│ - 求职目标设置               │
│ - 睡眠目标设置               │
│ - 分析时间目标               │
│ - 健身目标设置               │
│                              │
│ 或者设置内容：                │
│ - 其他设置项                 │
└─────────────────────────────┘
```

**实现方案**：
- 使用 State 管理当前 Tab（'goals' | 'settings'）
- 条件渲染 GoalConfig 或 SettingsPage
- 或者直接整合两个组件的代码

---

### 2. 更新底部导航

**文件**：`src/components/Layout/BottomNav.tsx`

**当前导航**：
```typescript
const TABS = [
  { id: 'today', label: '今日' },
  { id: 'week', label: '本周' },
  { id: 'goals', label: '目标' },  // ← 删除
  { id: 'matches', label: '赛程' },  // ← 改为柱状图
  { id: 'settings', label: '设置' },  // ← 删除
];
```

**新导航**：
```typescript
const TABS = [
  { id: 'today', label: '今日' },
  { id: 'week', label: '本周' },
  { id: 'goals-settings', label: '目标&设置' },  // ← 新增
  { id: 'charts', label: '柱状图' },  // ← 新增（代替赛程）
];
```

**更新**：
- 删除 'goals' 和 'settings'
- 新增 'goals-settings' 和 'charts'
- 更新 TabId 类型

---

### 3. 更新 App.tsx

**文件**：`src/App.tsx`

**更新路由**：
```typescript
case 'goals-settings':
  return <GoalSettingsPage />;
case 'charts':
  return <GoalVisualization />;  // ← 由 Agent UI-2 创建
```

---

### 4. 移除旧页面（可选）

**可以删除**：
- `src/components/GoalConfig/GoalConfig.tsx`（如果完全整合）
- 或者保留但不再使用

**保留**：
- `src/components/Settings/SettingsPage.tsx`（可能仍被使用）

---

## ✅ 完成标准

- [ ] 创建 GoalSettingsPage 组件
- [ ] 整合目标配置功能
- [ ] 整合设置功能
- [ ] 更新 BottomNav（4 个标签：今日、本周、目标&设置、柱状图）
- [ ] 更新 App.tsx 路由
- [ ] 移动端适配良好
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

---

## 📱 UI 参考

### 选项 A：Tab 切换

```
┌──────────────────────────────┐
│ 目标 & 设置                   │
├──────────────────────────────┤
│ 【目标】 【设置】              │
├──────────────────────────────┤
│ 目标内容...                   │
└──────────────────────────────┘
```

### 选项 B：上下排列

```
┌──────────────────────────────┐
│ 目标配置                      │
├──────────────────────────────┤
│ [目标设置内容]                │
├──────────────────────────────┤
│ 系统设置                      │
├──────────────────────────────┤
│ [设置内容]                    │
└──────────────────────────────┘
```

**推荐**：选项 A（Tab 切换），更简洁

---

## ⚠️ 注意事项

1. **不要破坏现有功能**
   - 目标配置功能必须完整保留
   - 设置功能必须完整保留

2. **用户体验**
   - Tab 切换流畅
   - 移动端适配良好

3. **代码质量**
   - 不要重复代码
   - 可以复用一个组件，然后条件渲染

---

## 📊 输出要求

输出到：`UI_MERGE_REPORT.md`

包含：
1. 实现的方案（Tab 切换 or 上下排列）
2. 代码变更清单
3. 测试结果

---

## ⏱️ 时间估计

2-3 小时

开始吧！
