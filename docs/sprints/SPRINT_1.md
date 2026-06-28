# LifeBalance - Sprint 1 任务清单

**Sprint 目标**：实现 MVP 核心功能 - 时间追踪 + 今日数据看板  
**时间周期**：2026-06-25 ~ 2026-07-08（2周）  
**Sprint 目标用户价值**：用户可以用手机/电脑记录每天的时间投入，看到实时的求职进度

---

## 📋 Sprint 1 任务分解

### 阶段1：项目脚手架搭建（Day 1-2）

#### Task 1.1: 技术栈初始化
- **负责人**：Frontend-Agent
- **任务描述**：
  - 初始化 Vite + React + TypeScript 项目
  - 配置 Tailwind CSS
  - 配置 ESLint + Prettier
  - 配置 Git 仓库结构（.gitignore, branch strategy）
- **验收标准**：
  - `npm run dev` 可以正常启动 ✅
  - 基础样式系统可用（Tailwind classes 生效）✅
  - 代码规范检查通过 ✅
- **优先级**：🔴 P0（阻塞后续所有任务）
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - Vite 5.x + React 18.x + TypeScript 5.x 项目初始化完成
  - Tailwind CSS 3.x 配置完成，包含 LifeBalance 主题色系统
  - ESLint + Prettier 配置完成并验证通过
  - 开发服务器成功启动（http://localhost:5173）

#### Task 1.2: 基础组件库搭建
- **负责人**：Frontend-Agent
- **任务描述**：
  - Button 组件（支持不同尺寸、颜色）
  - Card 组件
  - ProgressBar 组件
  - Modal 组件
  - 基础布局组件（Header, Footer, Navigation）
- **验收标准**：
  - 所有组件有基础的 TypeScript props 定义 ✅
  - 支持 Tailwind customization ✅
- **优先级**：🔴 P0
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - **Button**: 支持 5 种颜色变体（primary/secondary/success/warning/danger）、3 种尺寸、loading 状态
  - **Card**: 支持 CardHeader/CardBody/CardFooter 子组件
  - **Modal**: 支持 ESC 关闭、点击背景关闭、三种尺寸（sm/md/lg）
  - **ProgressBar**: 支持 4 种颜色变体、3 种尺寸、百分比标签、动画过渡
  - **Header**: 响应式顶部导航栏，支持左右自定义操作区
  - **BottomNav**: 底部标签导航，包含今日/本周/赛程/设置 4 个标签
  - **Layout**: 统一布局容器，整合 Header + Main + BottomNav
  - **Example.tsx**: 完整的组件展示页面，展示所有组件用法

---

### 阶段2：时间追踪核心功能（Day 3-7）

#### Task 2.1: 时间记录数据模型 + LocalStorage 层
- **负责人**：[需要分配给 Frontend-Agent]
- **任务描述**：
  - 定义 TypeScript types（参考 PRD 数据模型）
  - 实现 LocalStorage CRUD 操作：
    - `createTimeEntry()`
    - `updateTimeEntry()`
    - `deleteTimeEntry()`
    - `getTodayEntries()`
    - `getWeekEntries()`
  - 实现数据持久化层（存储抽象）
- **验收标准**：
  - 可以在 LocalStorage 中保存/读取数据
  - 数据格式符合 PRD 定义
  - 刷新页面后数据不丢失
- **优先级**：🔴 P0

#### Task 2.2: 时间追踪器 UI
- **负责人**：Frontend-Agent (Agent 3)
- **任务描述**：
  - 四个分类卡片（求职、观赛、分析、睡眠、健身）
  - 每个卡片支持点击"开始"/"停止"计时
  - 快速补录功能（点击卡片→弹出Modal→输入时长→保存）
  - 今日时间轴展示（类似 Toggl 的时间线视图）
- **验收标准**：
  - 点击"开始"后计时器跳动 ✅
  - 点击"停止"后记录保存到 LocalStorage ✅
  - 可以手动补录历史时间段 ✅
- **优先级**：🔴 P0
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - TypeScript 类型定义（TimeEntry, DailyGoal, ProgressiveGoal, WorldCupMatch, UserSettings）
  - LocalStorage 数据层实现（Storage, TimeEntryStorage, DailyGoalStorage, ProgressiveGoalStorage, WorldCupMatchStorage, UserSettingsStorage, BackupManager）
  - 数据查询函数（getTodayEntries, getWeekEntries, calculateDailyStats, calculateWeeklyStats, 睡眠归属计算, 健身降级判断）
  - Zustand 状态管理（TimeStore with startTimer, stopTimer, addManualEntry, deleteEntry, refreshEntries）
  - 时间追踪器 UI（TimeTracker.tsx - 5个分类卡片, 计时器, 进度条, 开始/停止按钮）
  - 快速补录 Modal（QuickLogModal.tsx - 日期/时间选择, 时长计算, 健身模式选择）
  - 时间轴视图（TimelineView.tsx - 今日记录列表, 删除功能, 颜色分类）

#### Task 2.3: 分类逻辑验证
- **负责人**：Frontend-Agent (Agent 3) + QA-Agent
- **任务描述**：
  - 确保：
    - 求职时间包含碎片化记录 ✅
    - 观赛时间和分析时间分开记录 ✅
    - 睡眠记录按自然日归属 ✅
  - 边界情况测试（跨天记录、负时长、重复记录等）
- **验收标准**：
  - 分类逻辑符合 PRD 规则 ✅
  - 无数据丢失或错误归属 ✅
- **优先级**：🟠 P1
- **状态**：✅ 已完成 (2026-06-25)
- **实现内容**：
  - worldcup_watch 和 worldcup_analysis 作为独立类别实现
  - 睡眠归属逻辑（凌晨 0-6 点计入前一天）
  - 数据验证（时长 >= 0, 结束时间 >= 开始时间）
  - 支持多次记录同一分类（碎片化时间）

---

### 阶段3：数据看板（Day 6-10）

#### Task 3.1: 今日数据汇总
- **负责人**：Frontend-Agent (Agent 3)
- **任务描述**：
  - 显示今日各维度总时长 ✅
  - 进度条 + 百分比展示 ✅
  - 是否达标的视觉标识（✅/❌）✅
- **验收标准**：
  - 实时更新（新增记录后自动刷新）✅
  - 数据计算准确 ✅
- **优先级**：🔴 P0
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - TodaySummary 组件（今日总览卡片, 各分类详情, 进度条, 达标标识）
  - calculateDailyStats 函数实现
  - 每5秒自动刷新数据

#### Task 3.2: 本周数据汇总
- **负责人**：Frontend-Agent (Agent 3)
- **任务描述**：
  - 本周累计各维度总时长 ✅
  - 日均值计算 ✅
  - 简单的柱状图或进度条对比 ✅
  - 可以按周查看（本周/上周切换，MVP 先只做本周）✅
- **验收标准**：
  - 可以按周查看（本周/上周切换）✅
  - 数据统计准确 ✅
- **优先级**：🟠 P1
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - WeekSummary 组件（本周总览, 各分类累计时长, 日均值, 达标情况统计）
  - calculateWeeklyStats 函数实现
  - 健身完成率计算
  - 求职/睡眠达标天数统计
  - 每10秒自动刷新数据

---

### 阶段4：用户反馈优化（Day 8-9）

#### Task 4.3: 撤销录入功能
- **负责人**：[已完成 - Agent 7]
- **任务描述**：
  - 时间轴视图的每条记录添加删除按钮
  - 删除前确认对话框
  - 删除后立即更新今日看板
- **验收标准**：
  - ✅ 可以删除任意分类的记录
  - ✅ 删除前有确认提示
  - ✅ 删除后数据立即刷新
- **优先级**：🔴 P0
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - TimelineView 添加删除按钮
  - 使用 Modal 确认对话框
  - 删除后自动刷新数据

#### Task 4.4: 比赛分析时间上限机制
- **负责人**：[已完成 - Agent 7]
- **任务描述**：
  - 将比赛分析从"目标"改为"上限"概念
  - 每日上限：60 分钟
  - 显示"今日额度还剩 X 分钟"
  - 额度用完提示："今日分析额度已用完"
- **验收标准**：
  - ✅ 分析时间超过 60 分钟时显示警告
  - ✅ 视觉上区分"额度充足/中等/不足/用完"
- **优先级**：🔴 P0
- **状态**：✅ 已完成 (2026-06-25)
- **完成内容**：
  - 数据模型修改（target → limit）
  - 4 个查询函数实现
  - 今日看板显示额度剩余
  - 数据自动迁移（向后兼容）

---

### 阶段5：测试 + 优化（Day 10-14）

#### Task 4.1: 功能测试
- **负责人**：[需要分配给 QA-Agent]
- **任务描述**：
  - 测试所有用户故事路径
  - 边界情况测试
  - 性能测试（大量数据时是否卡顿）
  - 移动端适配测试
- **验收标准**：
  - 测试用例通过率 100%
  - 无 blocking bug
- **优先级**：🔴 P0

#### Task 4.2: UI/UX 优化
- **负责人**：[需要分配给 Frontend-Agent]
- **任务描述**：
  - 根据测试结果调整样式
  - 优化交互细节（按钮点击反馈、加载状态）
  - 移动端响应式适配
  - 基础的可访问性支持
- **验收标准**：
  - 在主流移动设备上显示正常
  - 无明显 UI bug
- **优先级**：🟡 P2

---

## 🚀 Sprint 1 外延任务（可选，视时间情况）

### Optional Task A: 暗黑模式
- 基于 Tailwind 的 dark mode 实现

### Optional Task B: 数据导出
- 支持导出为 CSV（简单的日期+时间记录）

### Optional Task C: PWA 基础支持
- manifest.json
- 可安装到桌面

---

## 📊 Sprint 1 完成标志（Definition of Done）

**必须完成（DoD）**：
- ✅ Task 1.1, 1.2 完成（项目脚手架可用）
- ✅ Task 2.1, 2.2 完成（可以记录时间）
- ✅ Task 3.1 完成（可以看到今日数据）
- ✅ Task 4.1 完成（功能测试通过）

**Sprint Review 演示流程**：
1. 用户打开应用
2. 点击"开始记录"→ 选择"求职"
3. 等待30秒 → 点击"停止"
4. 查看今日数据看板 → 看到求职时间已更新
5. 快速补录 → 输入20分钟 → 保存
6. 查看本周累计数据

---

## 🎯 下一步（Sprint 2 预览）

Sprint 1 完成后，将进入 Sprint 2：
- 引入渐进式目标引擎（第一周固定2小时）
- 手动添加观赛计划功能
- 目标完成进度可视化

---

## 📝 团队协作规范

### 代码提交规范
```
feat: 新功能
fix: Bug修复
docs: 文档更新
style: 样式调整（不改变逻辑）
refactor: 重构
test: 测试相关
chore: 构建/工具相关
```

### 分支策略
- `main`: 稳定分支
- `feature/*`: 新功能开发分支
- `fix/*`: Bug修复分支

### 文档同步要求
- **TL 负责**：PRD 和 Sprint 文档的及时更新
- **开发人员负责**：代码提交时更新相关技术文档
- **每次 Sprint Review 前**：TL 负责整理用户反馈并更新 PRD

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*状态：待任务分配*
