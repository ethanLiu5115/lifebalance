# LifeBalance - 项目 README

## 🎯 项目简介

**LifeBalance** 是一款个人时间管理系统，专门为"多目标冲突场景"设计。

### 核心场景
> 在世界杯期间不失控：既不错过每一场比赛，也不耽误求职进度，同时维持健康节奏。

### 解决的问题
- 世界杯观赛与求职准备的时间争夺
- 熬夜看球导致的睡眠不足
- 多目标并行时的优先级混乱

---

## ✨ 核心功能

### Sprint 1（开发中）
- ⏱️ **时间追踪**：快速记录四个维度的活动
  - 💼 求职（学习、投简历、面试准备）
  - ⚽ 世界杯（观赛 + 分析，分开追踪）
  - 💤 睡眠
  - 🏋️ 健身
- 📊 **今日数据看板**：实时显示各维度时长
- 💾 **数据持久化**：LocalStorage 本地存储

### Sprint 2（规划中）
- 🎯 **渐进式目标引擎**：根据你的节奏动态调整每日最低要求
- 📅 **观赛计划**：手动添加比赛计划
- 📈 **进度可视化**：目标完成进度条

### Sprint 3（规划中）
- 🧠 **智能降级机制**：睡眠不足时自动调整健身计划
- 📉 **本周数据洞察**：7天趋势分析
- 🔔 **Web 提醒**：目标未完成时推送通知

---

## 🏗️ 技术栈

### 前端
- **React 18** + **TypeScript**
- **Vite** - 极速构建
- **Tailwind CSS** - 原子化 CSS
- **Zustand** - 轻量状态管理
- **Recharts** - 数据可视化

### 数据存储
- **LocalStorage** + **IndexedDB**（MVP 阶段）
- 计划支持云端同步（后续版本）

### 部署
- Vercel / Netlify（待定）
- PWA 支持（可安装到桌面）

---

## 🚀 快速开始

### 环境要求
- Node.js >= 18
- npm 或 yarn

### 安装
```bash
# 克隆项目
git clone https://github.com/YOUR_USERNAME/LifeBalance.git
cd LifeBalance

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 构建
```bash
# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

---

## 📂 项目结构

```
LifeBalance/
├── docs/                          # 📚 项目文档（67 个文档）
│   ├── prd/                       # PRD 需求文档
│   │   ├── PRD.md
│   │   ├── FEATURE_DISCUSSION.md
│   │   └── USER_FEEDBACK.md
│   │
│   ├── architecture/              # 架构设计文档
│   │   ├── ARCHITECTURE.md
│   │   ├── DATA_LAYER_DESIGN.md
│   │   └── SETUP.md
│   │
│   ├── sprints/                   # Sprint 规划和报告
│   │   ├── SPRINT_1.md
│   │   ├── SPRINT_1_FINAL_REPORT.md
│   │   ├── SPRINT_2_DRAFT.md
│   │   └── ...
│   │
│   ├── tasks/                     # 任务分配和追踪
│   │   ├── PROJECT_BOARD.md
│   │   ├── TASK_ASSIGNMENT.md
│   │   └── AGENT_*.md
│   │
│   ├── bugfix/                    # Bug 修复文档
│   │   ├── BUGFIX_TASK_V*.md
│   │   ├── BUGFIX_REPORT_V*.md
│   │   └── ...
│   │
│   └── [其他文档见 docs/README.md]
│
├── src/                           # 源代码
│   ├── components/                # React 组件
│   │   ├── common/                # 通用组件
│   │   ├── TimeTracker/           # 时间追踪模块
│   │   ├── Dashboard/             # 数据看板模块
│   │   └── Layout/                # 布局组件
│   ├── store/                     # Zustand 状态管理
│   ├── lib/                       # 工具函数
│   │   ├── storage.ts             # LocalStorage 封装
│   │   └── utils.ts               # 通用工具
│   └── types/                     # TypeScript 类型定义
│
├── README.md                      # 项目主 README
├── USAGE.md                       # 使用说明
├── package.json
├── vite.config.ts
└── ...
```

**📚 文档导航**：详见 [docs/README.md](docs/README.md)

---

## 📋 开发流程

### 分支策略
- `main` - 稳定分支
- `feature/*` - 新功能开发
- `fix/*` - Bug 修复

### 提交规范
```
feat: 新功能
fix: Bug 修复
docs: 文档更新
style: 样式调整
refactor: 重构
test: 测试
chore: 构建/工具
```

---

## 🗓️ 迭代计划

| Sprint | 周期 | 目标 | 状态 |
|--------|------|------|------|
| Sprint 1 | Week 1-2 | MVP 核心（时间追踪 + 看板） | 🔄 开发中 |
| Sprint 2 | Week 3 | 目标系统 + 观赛计划 | ⏸️ 待启动 |
| Sprint 3 | Week 4 | 智能规则 + 数据洞察 | ⏸️ 待规划 |
| Sprint 4+ | TBD | 优化迭代 | 🔮 规划中 |

---

## 🤝 贡献者

- **Product Owner**：Yifei Liu
- **Tech Lead**：Claude
- **开发团队**：AI SubAgents

---

## 📄 许可证

MIT License

---

## 📞 联系方式

- 项目仓库：[GitHub](https://github.com/YOUR_USERNAME/LifeBalance)
- 问题反馈：[Issues](https://github.com/YOUR_USERNAME/LifeBalance/issues)

---

**Built with ❤️ during World Cup 2026**
