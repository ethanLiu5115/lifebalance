# Agent UI-2 - 创建柱状图可视化页面

## 🎯 任务目标

创建一个独立的柱状图可视化标签页，代替"赛程"标签页，显示本周实际 vs 目标的对比。

## 📋 前置条件

- ✅ Sprint 1 & 2 所有功能已完成
- ✅ 本周数据统计功能正常（WeekSummary）
- ✅ 目标配置功能正常（GoalConfig）

## 📚 参考文档

1. **用户反馈**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/prd/USER_FEEDBACK.md（反馈 #29）
2. **任务计划**：/Users/liuyifei/PycharmProjects/LifeBalance/docs/tasks/TASK_SPRINT2_PLUS.md
3. **Sprint 2 需求**：`docs/sprints/SPRINT_2_DRAFT.md`（提到 Recharts）

## 🔨 核心任务

### 1. 安装 Recharts

**命令**：
```bash
npm install recharts
```

**验证**：
- 检查 package.json 是否添加 recharts
- 检查是否能正常导入

---

### 2. 创建柱状图组件

**文件**：`src/components/Charts/GoalBarChart.tsx`

**功能**：
- 显示 5 个分类的柱状图
- 每组 2 个柱子：实际时长 vs 目标时长
- 颜色区分：
  - 实际 ≥ 目标：绿色（#10B981）
  - 实际 < 目标：红色/黄色（#EF4444 / #F59E0B）

**数据格式**：
```typescript
interface ChartData {
  category: string;  // '求职' | '观赛' | '分析' | '睡眠' | '健身'
  actual: number;    // 实际时长（分钟）
  target: number;    // 目标时长（分钟）
}
```

**UI 设计**：
```
┌─────────────────────────────────────┐
│ 本周目标完成情况                     │
├─────────────────────────────────────┤
│ 求职  │ ████████ 120 │ ██████████ 140 │
│ 观赛  │ ████ 60 │ ██████ 80        │
│ 分析  │ ██████ 80 │ ████████ 100    │
│ 睡眠  │ ██████████ 180 │ ██████████ 200 │
│ 健身  │ ████ 20 │ ██████ 30        │
└─────────────────────────────────────┘

图例：
■ 实际时长
■ 目标时长
```

**使用 Recharts**：
```typescript
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

<ResponsiveContainer width="100%" height={400}>
  <BarChart data={chartData}>
    <CartesianGrid strokeDasharray="3 3" />
    <XAxis dataKey="category" />
    <YAxis />
    <Tooltip />
    <Legend />
    <Bar dataKey="actual" fill="#10B981" name="实际" />
    <Bar dataKey="target" fill="#3B82F6" name="目标" />
  </BarChart>
</ResponsiveContainer>
```

---

### 3. 创建柱状图页面

**文件**：`src/components/Charts/GoalVisualization.tsx`

**功能**：
- 显示本周柱状图
- 显示本周统计摘要（总时长、达标率等）
- 响应式设计

**UI 布局**：
```
┌─────────────────────────────────────┐
│ 📊 本周目标完成情况                   │
├─────────────────────────────────────┤
│ 本周：6月23日 - 6月29日              │
├─────────────────────────────────────┤
│ [柱状图区域]                         │
│                                     │
│ 图例：实际 vs 目标                    │
├─────────────────────────────────────┤
│ 本周统计：                           │
│ - 总时长：xxx 分钟                    │
│ - 达标率：xx%                        │
│ - 日均求职：xx 分钟                   │
└─────────────────────────────────────┘
```

---

### 4. 更新底部导航

**文件**：`src/components/Layout/BottomNav.tsx`

**当前**：
```typescript
{ id: 'matches', label: '赛程' }
```

**改为**：
```typescript
{ id: 'charts', label: '柱状图' }
```

**TabId 类型**：
```typescript
export type TabId = 'today' | 'week' | 'goals-settings' | 'charts';
```

---

### 5. 更新 App.tsx

**文件**：`src/App.tsx`

**添加路由**：
```typescript
case 'charts':
  return <GoalVisualization />;
```

---

### 6. 数据源

**使用现有函数**：
- `calculateWeeklyStats()` - 获取本周统计数据
- `getDailyTarget(date, category)` - 获取每日目标

**数据转换**：
```typescript
const chartData = [
  {
    category: '求职',
    actual: weekStats.totals.job,
    target: 120 * 7,  // 120分钟/天 × 7天
  },
  {
    category: '观赛',
    actual: weekStats.totals.worldcupWatch,
    target: 0,  // 观赛无目标
  },
  {
    category: '分析',
    actual: weekStats.totals.worldcupAnalysis,
    target: 60 * 7,  // 60分钟/天 × 7天
  },
  {
    category: '睡眠',
    actual: weekStats.totals.sleep,
    target: 300 * 7,  // 5小时/天 × 7天（注意：按分钟）
  },
  {
    category: '健身',
    actual: weekStats.totals.fitness,
    target: 5,  // 5次/周
  },
];
```

**注意**：
- 睡眠目标可能按分钟或次数，需要确认
- 健身目标是次数（次），不是分钟

---

## ✅ 完成标准

- [ ] 安装 Recharts
- [ ] 创建 GoalBarChart 组件
- [ ] 创建 GoalVisualization 页面
- [ ] 显示 5 个分类的柱状图
- [ ] 颜色区分：超过目标（绿色）、未达标（红色/黄色）
- [ ] 更新底部导航（"赛程" → "柱状图"）
- [ ] 更新 App.tsx 路由
- [ ] 移动端适配良好
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

---

## 📱 UI 参考

### 柱状图样式

**超过目标**：
- 实际柱：绿色（#10B981）
- 目标柱：蓝色（#3B82F6）

**未达标**：
- 实际柱：红色（#EF4444）
- 目标柱：蓝色（#3B82F6）

**交互**：
- 鼠标悬停显示具体数值
- 响应式宽度

---

## ⚠️ 注意事项

1. **数据准确性**
   - 确保本周统计准确
   - 确保目标计算正确

2. **视觉效果**
   - 柱状图要清晰易读
   - 颜色对比明显
   - 增强成就感

3. **性能**
   - 柱状图渲染性能
   - 数据量大时的性能

---

## 📊 输出要求

输出到：`UI_CHARTS_REPORT.md`

包含：
1. 柱状图实现方案
2. 代码变更清单
3. 截图（如可能）
4. 测试结果

---

## ⏱️ 时间估计

2-3 小时

开始吧！
