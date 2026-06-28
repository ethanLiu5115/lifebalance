# LifeBalance - 技术架构设计

## 🏗️ 系统架构

### 整体架构图

```
┌─────────────────────────────────────────────────┐
│                     UI Layer                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │TimeTracker│ │Dashboard │ │Settings  │        │
│  └──────────┘ └──────────┘ └──────────┘        │
├─────────────────────────────────────────────────┤
│                 State Management                 │
│              (Zustand / React Context)           │
├─────────────────────────────────────────────────┤
│                  Data Layer                       │
│  ┌────────────────────────────────────┐         │
│  │  LocalStorage + IndexedDB Adapter   │         │
│  └────────────────────────────────────┘         │
└─────────────────────────────────────────────────┘
```

---

## 📂 项目结构

```
LifeBalance/
├── public/                            # 静态资源
├── src/                               # 源代码
│   ├── components/
│   │   ├── common/                    # 通用组件
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── ...
│   │   ├── TimeTracker/               # 时间追踪模块
│   │   │   ├── TimeEntryCard.tsx
│   │   │   ├── QuickLogModal.tsx
│   │   │   ├── TimelineView.tsx
│   │   │   └── Timer.tsx
│   │   ├── Dashboard/                 # 数据看板模块
│   │   │   ├── TodaySummary.tsx
│   │   │   ├── WeekSummary.tsx
│   │   │   ├── ProgressCard.tsx
│   │   │   └── Chart.tsx
│   │   └── Layout/
│   │       ├── Header.tsx
│   │       ├── Navigation.tsx
│   │       └── BottomNav.tsx
│   ├── store/                         # Zustand 状态管理
│   │   ├── timeStore.ts               # 时间记录状态
│   │   ├── goalStore.ts               # 目标配置状态
│   │   └── uiStore.ts                 # UI 状态
│   ├── lib/
│   │   ├── storage.ts                 # LocalStorage 封装
│   │   ├── utils.ts                   # 通用工具
│   │   └── constants.ts               # 常量定义
│   ├── types/
│   │   └── index.ts                   # TypeScript 类型定义
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/                              # 📚 项目文档（67 个文档）
│   ├── prd/                           # PRD 需求文档（3 个）
│   ├── architecture/                  # 架构设计文档（3 个）
│   ├── sprints/                       # Sprint 规划和报告（8 个）
│   ├── tasks/                         # 任务分配（16 个）
│   ├── bugfix/                        # Bug 修复（15 个）
│   ├── test-reports/                  # 测试报告（4 个）
│   ├── evaluations/                   # 评估反思（6 个）
│   ├── changelog/                     # 变更日志（1 个）
│   ├── other/                         # 其他文档（10 个）
│   └── README.md                      # 文档导航
├── .env.example
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

**📚 文档导航**：详见 [docs/README.md](docs/README.md)

---

## 🎨 组件设计规范

### 颜色系统

```typescript
const COLORS = {
  // 功能色彩
  job: {
    primary: '#3B82F6',   // 蓝色 - 求职
    bg: '#EFF6FF',
    light: '#DBEAFE'
  },
  worldcup: {
    watch: '#10B981',      // 绿色 - 观赛
    analysis: '#059669',   // 深绿色 - 分析
    bg: '#ECFDF5',
    light: '#D1FAE5'
  },
  sleep: {
    primary: '#8B5CF6',    // 紫色 - 睡眠
    bg: '#F5F3FF',
    light: '#EDE9FE'
  },
  fitness: {
    primary: '#F97316',    // 橙色 - 健身
    bg: '#FFF7ED',
    light: '#FFEDD5'
  },

  // 状态色彩
  success: '#10B981',      // 达标
  warning: '#F59E0B',      // 警告
  error: '#EF4444',        // 未达标
}
```

---

## 💾 数据存储策略

### LocalStorage Schema

```typescript
// Keys
STORAGE_KEYS = {
  TIME_ENTRIES: 'lifebalance_time_entries',
  DAILY_GOALS: 'lifebalance_daily_goals',
  PROGRESSIVE_GOAL_CONFIG: 'lifebalance_progressive_config',
  MATCH_PLANS: 'lifebalance_match_plans',
  USER_SETTINGS: 'lifebalance_settings',
} as const

// Data Format
interface TimeEntry {
  id: string
  category: TimeCategory
  startTime: string // ISO 8601
  endTime: string
  duration: number
  note?: string
  fitnessMode?: 'strength' | 'cardio'
  createdAt: string
}

interface DailyGoal {
  date: string // YYYY-MM-DD
  jobTarget: number
  sleepTarget: number
  fitnessTarget: number
  worldcupAnalysisTarget?: number
  
  actualJob: number
  actualSleep: number
  actualFitness: number
  actualWorldcupWatch: number
  actualWorldcupAnalysis: number
  
  isGoalMet: {
    job: boolean
    sleep: boolean
    fitness: boolean
  }
}
```

### 数据查询优化

```typescript
// 今日数据查询
export const getTodayData = () => {
  const today = new Date().toISOString().split('T')[0]
  const entries = storage.get<TimeEntry[]>(STORAGE_KEYS.TIME_ENTRIES) || []
  const goals = storage.get<DailyGoal>(`${STORAGE_KEYS.DAILY_GOALS}_${today}`)
  
  return {
    entries: entries.filter(e => e.startTime.startsWith(today)),
    goals
  }
}

// 本周数据查询
export const getWeekData = () => {
  const weekDates = getLast7Days()
  const entries = storage.get<TimeEntry[]>(STORAGE_KEYS.TIME_ENTRIES) || []
  
  return weekDates.map(date => ({
    date,
    entries: entries.filter(e => e.startTime.startsWith(date))
  }))
}
```

---

## 🔄 状态管理设计

### Zustand Store 架构

```typescript
// store/timeStore.ts
interface TimeStore {
  entries: TimeEntry[]
  isLoading: boolean
  
  // Actions
  addEntry: (entry: Omit<TimeEntry, 'id' | 'createdAt'>) => void
  updateEntry: (id: string, updates: Partial<TimeEntry>) => void
  deleteEntry: (id: string) => void
  getTodayEntries: () => TimeEntry[]
  getWeekEntries: () => TimeEntry[]
  
  // Computed
  getTotalDuration: (category?: TimeCategory) => number
}

// store/goalStore.ts
interface GoalStore {
  currentGoal: DailyGoal | null
  progressiveConfig: ProgressiveGoal
  
  // Actions
  setGoal: (date: string, goal: Partial<DailyGoal>) => void
  updateProgress: (date: string, actual: Partial<DailyGoal>) => void
  checkGoalStatus: (date: string) => void
}

// store/uiStore.ts
interface UIStore {
  isQuickLogOpen: boolean
  selectedCategory: TimeCategory | null
  currentTimer: {
    category: TimeCategory
    startTime: Date | null
    isRunning: boolean
  }
  
  // Actions
  openQuickLog: (category: TimeCategory) => void
  closeQuickLog: () => void
  startTimer: (category: TimeCategory) => void
  stopTimer: () => void
}
```

---

## 🧪 测试策略

### 单元测试
- **工具**：Vitest + React Testing Library
- **覆盖率目标**：核心逻辑 80%+

### 测试重点
1. **时间计算逻辑**
   - 跨天数据处理
   - 睡眠归属计算
   - 本周/今日数据筛选

2. **渐进式目标逻辑**
   - 达标判断
   - 递增/递减规则
   - 边界条件

3. **降级机制**
   - 睡眠不足检测
   - 健身模式降级
   - 连续未达标判断

### 测试文件结构
```
src/
├── __tests__/
│   ├── utils.test.ts
│   ├── storage.test.ts
│   └── store/
│       ├── timeStore.test.ts
│       └── goalStore.test.ts
```

---

## 🚀 部署方案（MVP阶段）

### 开发环境
```bash
npm run dev     # 启动开发服务器
npm run build   # 构建生产版本
npm run preview # 预览生产构建
```

### 生产部署（后续评估）
- **方案 A**：Vercel / Netlify（静态托管）
- **方案 B**：GitHub Pages（免费）
- **方案 C**：Cloudflare Pages（CDN加速）

---

## 📦 依赖清单（planned）

### 核心依赖
```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "zustand": "^4.5.0",          // 状态管理
    "recharts": "^2.10.3",         // 数据可视化
    "date-fns": "^3.0.0"           // 日期处理
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.3.5",
    "typescript": "^5.2.2",
    "vite": "^5.0.0",
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.1.0",
    "eslint": "^8.56.0",
    "prettier": "^3.1.0"
  }
}
```

---

## 🔐 安全考虑

### 数据隐私
- 所有数据存储在本地浏览器（LocalStorage）
- 不上传任何数据到云端
- 用户完全掌控自己的数据

### 后续考虑（非 MVP）
- 导出数据加密
- 云端同步的端到端加密
- GDPR 合规性检查

---

## 🎯 性能目标

- **首次加载时间**：< 2秒
- **交互响应时间**：< 100ms
- **Lighthouse 评分**：> 85分
- **移动端适配**：支持 375px ~ 1440px 宽度

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*状态：待技术评审*
