# LifeBalance - 使用说明

## 🚀 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
npm run dev
```

应用将在 http://localhost:5173 启动

### 构建生产版本
```bash
npm run build
```

### 代码检查
```bash
npm run lint
```

---

## 📱 功能说明

### 1. 时间追踪器

**开始记录**:
- 点击任意分类卡片的"开始"按钮
- 计时器开始跳动，显示已记录时长
- 再次点击"停止"按钮结束计时

**快速补录**:
- 点击分类卡片的"补录"按钮
- 选择日期、开始时间、结束时间
- 时长自动计算
- 添加备注（可选）
- 健身分类可以选择"力量训练"或"有氧运动"

**删除记录**:
- 在时间轴视图中，点击记录右侧的"删除"按钮
- 确认删除

### 2. 今日数据

- **总览卡片**：显示今日记录总数和总时长
- **分类详情**：每个分类显示累计时长和目标进度
- **达标标识**：✅ 表示达标，❌ 表示未达标
- **自动刷新**：每 5 秒自动更新数据

### 3. 本周数据

- **本周总览**：显示本周记录总数、总时长、日均时长
- **分类累计**：每个分类显示本周累计时长和日均值
- **达标统计**：求职达标天数、睡眠达标天数、健身完成率
- **自动刷新**：每 10 秒自动更新数据

---

## 🎯 分类说明

| 分类 | 图标 | 说明 | 目标 |
|------|------|------|------|
| 求职 | 💼 | 刷招聘网站、看面经、听播客等 | 2小时/天 |
| 观赛 | ⚽ | 世界杯观赛时间 | 无目标 |
| 分析 | 📊 | 比赛分析、查看赔率、研究球队数据 | 1小时/天 |
| 睡眠 | 💤 | 睡眠时间（凌晨0-6点归属前一天） | 5小时/天 |
| 健身 | 🏋️ | 健身运动（力量训练/有氧） | 30分钟/天 |

---

## 💾 数据存储

所有数据存储在浏览器的 LocalStorage 中，键名前缀为 `lifebalance_`：

- `lifebalance_time_entries` - 时间记录
- `lifebalance_daily_goals` - 每日目标
- `lifebalance_progressive_config` - 渐进式目标配置
- `lifebalance_match_plans` - 观赛计划
- `lifebalance_settings` - 用户设置
- `lifebalance_data_version` - 数据版本号

### 数据备份

在浏览器控制台中执行：
```javascript
import { BackupManager } from './src/lib/storage'
const backupManager = new BackupManager()
backupManager.exportToFile()  // 导出备份
```

---

## 🛠️ 技术栈

- **React 18** + **TypeScript 5**
- **Vite 5** - 快速构建
- **Tailwind CSS 3** - 样式系统
- **Zustand 4** - 状态管理
- **date-fns 3** - 日期处理
- **uuid** - ID 生成

---

## 📂 项目结构

```
src/
├── components/
│   ├── common/          # 基础组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   └── ProgressBar.tsx
│   ├── Layout/          # 布局组件
│   │   ├── Header.tsx
│   │   ├── BottomNav.tsx
│   │   └── Layout.tsx
│   ├── TimeTracker/     # 时间追踪器
│   │   ├── TimeTracker.tsx
│   │   ├── QuickLogModal.tsx
│   │   └── TimelineView.tsx
│   └── Dashboard/       # 数据看板
│       ├── TodaySummary.tsx
│       └── WeekSummary.tsx
├── lib/                 # 工具库
│   ├── storage.ts       # LocalStorage 数据层
│   ├── queries.ts       # 数据查询函数
│   └── utils.ts         # 工具函数
├── store/               # 状态管理
│   └── timeStore.ts     # 时间追踪状态
├── types/               # TypeScript 类型定义
│   └── index.ts
├── App.tsx              # 主应用
└── main.tsx             # 入口文件
```

---

## 🎨 设计原则

- **极简主义**：减少操作成本，专注核心功能
- **移动端优先**：375px 宽度优先适配
- **即时反馈**：计时器实时跳动，数据自动刷新
- **渐进式目标**：求职时间逐步提升（2小时 → 5小时）

---

## 📝 开发日志

### 2026-06-25 - Agent 3 完成核心功能

**完成内容**:
- ✅ TypeScript 类型定义（5个核心接口）
- ✅ LocalStorage 数据层（6个存储类）
- ✅ 数据查询函数（今日/本周统计、睡眠归属、降级判断）
- ✅ Zustand 状态管理（计时器、CRUD 操作）
- ✅ 时间追踪器 UI（TimeTracker + QuickLogModal + TimelineView）
- ✅ 今日数据汇总（TodaySummary）
- ✅ 本周数据汇总（WeekSummary）
- ✅ ESLint 检查通过（0 errors）
- ✅ TypeScript 编译通过
- ✅ 开发服务器启动成功

**代码统计**:
- 10 个核心文件
- ~2100 行代码
- 完整的 JSDoc 注释

**下一步**:
- Sprint 2: 渐进式目标引擎、世界杯赛程集成
- QA 测试：功能测试、边界测试、移动端适配测试

---

## 📄 License

MIT
