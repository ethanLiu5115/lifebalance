# UI 合并报告：目标 & 设置页面整合

**完成时间**：2026-06-28
**执行人**：Claude Code (Agent)
**关联任务**：AGENT_UI_MERGE_GOALS_SETTINGS.md

---

## 1. 实现方案

采用 **Tab 切换方案**（选项 A）：
- 在目标 & 设置页面顶部显示「目标」「设置」两个 Tab 按钮
- 点击 Tab 切换显示对应内容（目标配置 / 设置）
- UI 简洁，符合移动端使用习惯

---

## 2. 代码变更清单

### 2.1 新建文件

| 文件路径 | 说明 |
|---|---|
| `src/components/Settings/GoalSettingsPage.tsx` | 合并页面组件，内含 Tab 切换逻辑 |

**关键代码**：
```tsx
type TabType = 'goals' | 'settings';

// 顶部 Tab 切换
{activeTab === 'goals' && <GoalConfig />}
{activeTab === 'settings' && <SettingsPage />}
```

### 2.2 修改文件

#### `src/components/Layout/BottomNav.tsx`
- 更新 `TabId` 类型：
  ```typescript
  // 旧：'today' | 'week' | 'goals' | 'matches' | 'settings'
  // 新：
  export type TabId = 'today' | 'week' | 'goals-settings' | 'charts';
  ```
- 更新 `tabs` 数组：5 个标签 → 4 个标签
  - 删除 `goals`、`matches`、`settings`
  - 新增 `goals-settings`（目标&设置）、`charts`（柱状图）

#### `src/App.tsx`
- 删除 `MatchesPage`、`SettingsPage`、`GoalConfig` 的直接引用
- 新增 `GoalSettingsPage` 引入
- 更新路由：
  - `case 'goals-settings'` → 渲染 `<GoalSettingsPage />`
  - `case 'charts'` → 占位提示（待 Agent UI-2 实现柱状图）
- 删除旧路由 `case 'goals'`、`case 'matches'`、`case 'settings'`

### 2.3 未修改文件（保留原样）

| 文件 | 说明 |
|---|---|
| `src/components/GoalConfig/GoalConfig.tsx` | 完整保留，被 GoalSettingsPage 复用 |
| `src/components/Settings/SettingsPage.tsx` | 完整保留，被 GoalSettingsPage 复用 |

---

## 3. 测试结果

| 检查项 | 结果 |
|---|---|
| TypeScript 编译 (`tsc --noEmit`) | ✅ 通过，0 错误 |
| ESLint (`eslint .`) | ✅ 通过，0 errors |
| Vite 生产构建 (`npm run build`) | ✅ 成功（381 modules，耗时 739ms） |
| Vitest 单测 (`npx vitest run`) | ✅ 50/50 通过 |

---

## 4. 完成标准核查

- [x] 创建 GoalSettingsPage 组件（含 Tab 切换）
- [x] 整合目标配置功能（复用 GoalConfig）
- [x] 整合设置功能（复用 SettingsPage）
- [x] 更新 BottomNav（4 个标签：今日、本周、目标&设置、柱状图）
- [x] 更新 App.tsx 路由
- [x] 移动端适配（Tab 使用 flex-1 等宽，触控区域 ≥ 56px）
- [x] ESLint 0 errors
- [x] TypeScript 编译通过

---

## 5. 后续说明

- 底部导航由原来的 **5 个标签**（今日、本周、目标、赛程、设置）精简为 **4 个标签**（今日、本周、目标&设置、柱状图）
- 「柱状图」标签页目前显示占位提示，具体实现由 **Agent UI-2** 负责
- 旧的 `goals`、`matches`、`settings` TabId 已废弃，如有其他模块引用需同步更新
