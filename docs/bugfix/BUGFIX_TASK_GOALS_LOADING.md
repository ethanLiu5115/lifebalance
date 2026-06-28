# Bug #15 - 目标页面一直加载中 - 修复任务

**优先级**：🔴 P0（阻止功能使用）
**报告时间**：2026-06-26
**报告人**：用户
**状态**：待修复

---

## 问题描述

**症状**：
- 进入"目标"标签页后，页面一直显示加载中
- 无法查看目标配置和进度

**环境**：
- 浏览器：Chrome/Safari
- 操作系统：macOS
- 本地开发环境（npm run dev）

---

## 复现步骤

1. 启动应用（npm run dev）
2. 点击"目标"标签
3. 页面显示加载中，无法正常显示内容

---

## 相关文件

### 核心文件

- `src/components/GoalConfig/GoalConfig.tsx` - 目标配置组件
- `src/components/GoalProgress/GoalProgress.tsx` - 目标进度组件
- `src/lib/goalEngine.ts` - 目标计算引擎
- `src/lib/storage.ts` - 数据存储层

---

## 可能的原因

### 1. GoalConfig 组件多次 setState 导致性能问题

**代码位置**：`GoalConfig.tsx:54-76`（loadData 函数）

**问题**：
```typescript
const loadData = useCallback(() => {
  const currentConfig = ProgressiveGoalStorage.get();
  if (currentConfig) {
    setConfig(currentConfig);  // 第 1 次 setState
    setEditingTarget(currentConfig.currentJobTarget.toString());
  }

  const stats = getWeekStatsForGoalAdjustment();
  setWeekStats(stats);  // 第 2 次 setState

  const rate = getWeeklyAchievementRate();
  setAchievementRate(rate);  // 第 3 次 setState

  const predicted = predictNextWeekTarget();
  setPredictedGoal(predicted);  // 第 4 次 setState

  loadAdjustmentHistory();  // 内部又调用 setAdjustmentHistory
}, []);
```

**影响**：
- 每次 loadData 调用导致 5 次状态更新
- 可能触发 5 次重渲染
- 数据量大时可能导致页面"卡住"

**修复方案**：
- 将多次 setState 合并为一次（使用单个状态对象）
- 或者保持分开，但添加 Loading 状态

---

### 2. getWeekStatsForGoalAdjustment 性能问题

**代码位置**：`goalEngine.ts:261-319`

**问题**：
- 遍历 7 天，每天调用 `DailyGoalStorage.getByDateRange()`
- 如果 DailyGoal 数据量大，可能导致性能问题

**修复方案**：
- 优化查询逻辑
- 或者添加缓存机制

---

### 3. useEffect 依赖导致的无限循环

**代码位置**：`GoalConfig.tsx:78-88`

```typescript
useEffect(() => {
  loadData();
}, [loadData]);

useEffect(() => {
  const handleFocus = () => loadData();
  window.addEventListener('focus', handleFocus);
  return () => window.removeEventListener('focus', handleFocus);
}, [loadData]);
```

**问题**：
- loadData 使用 useCallback，依赖数组为空 `[]`
- 理论上不会改变，但需要验证

**修复方案**：
- 确保 loadData 不会在每次渲染时重新创建
- 或者移除其中一个 useEffect

---

## 修复方案（推荐）

### 方案 1：合并状态更新 + 添加 Loading

**修改 GoalConfig.tsx**：

```typescript
export const GoalConfig: React.FC = () => {
  const [config, setConfig] = useState<ProgressiveGoal | null>(null);
  const [editingTarget, setEditingTarget] = useState<string>('');
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);  // 新增 Loading 状态

  // 合并所有数据为单个状态对象
  const [data, setData] = useState<{
    weekStats: WeekStats | null;
    achievementRate: { jobRate: number; sleepRate: number; fitnessRate: number; startDate: string; endDate: string; } | null;
    predictedGoal: ProgressiveGoal | null;
    adjustmentHistory: HistoryEntry[];
  }>({
    weekStats: null,
    achievementRate: null,
    predictedGoal: null,
    adjustmentHistory: [],
  });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      // 并行加载所有数据
      const [currentConfig, stats, rate, predicted, history] = await Promise.all([
        Promise.resolve(ProgressiveGoalStorage.get()),
        Promise.resolve(getWeekStatsForGoalAdjustment()),
        Promise.resolve(getWeeklyAchievementRate()),
        Promise.resolve(predictNextWeekTarget()),
        Promise.resolve(loadAdjustmentHistory()),
      ]);

      if (currentConfig) {
        setConfig(currentConfig);
        setEditingTarget(currentConfig.currentJobTarget.toString());
      }

      setData({
        weekStats: stats,
        achievementRate: rate,
        predictedGoal: predicted,
        adjustmentHistory: history,
      });
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 渲染 Loading 状态
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-2xl mb-2">⏳</div>
          <div className="text-gray-600">加载中...</div>
        </div>
      </div>
    );
  }

  // ... 其余代码
};
```

**优点**：
- 明确显示 Loading 状态
- 并行加载数据，提升性能
- 只触发 1 次重渲染

---

### 方案 2：保持现状，仅添加 Loading 状态

如果性能不是主要问题，可以只添加 Loading 状态，让用户知道页面正在加载。

---

## 验证步骤

1. **启动应用**：`npm run dev`
2. **打开浏览器控制台**：查看是否有错误
3. **点击"目标"标签**：观察是否还出现加载中
4. **检查 Performance**：查看是否有长时间运行的脚本
5. **检查 Console**：查看是否有 React 警告（如"Maximum update depth exceeded"）

---

## 完成标准

- [ ] 目标页面可以正常显示（不再一直加载中）
- [ ] 页面加载时间 < 2 秒
- [ ] 控制台无错误
- [ ] ESLint 0 errors
- [ ] TypeScript 编译通过

---

## 时间估计

1-2 小时

---

开始吧！先调查问题原因，然后实施修复。
