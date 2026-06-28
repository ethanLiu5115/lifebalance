# LifeBalance - 文档目录结构

**整理时间**：2026-06-25
**整理人**：TL（Claude）
**原因**：67 个 md 文件全部堆在根目录，难以维护

---

## 📂 文档目录结构

```
LifeBalance/
├── docs/                          # 所有项目文档
│   ├── prd/                       # PRD 需求文档（3 个）
│   │   ├── PRD.md
│   │   ├── FEATURE_DISCUSSION.md
│   │   └── USER_FEEDBACK.md
│   │
│   ├── architecture/              # 架构设计文档（3 个）
│   │   ├── ARCHITECTURE.md
│   │   ├── DATA_LAYER_DESIGN.md
│   │   └── SETUP.md
│   │
│   ├── sprints/                   # Sprint 规划和报告（9 个）
│   │   ├── SPRINT_1.md
│   │   ├── SPRINT_1_COMPLETE.md
│   │   ├── SPRINT_1_FINAL_REPORT.md
│   │   ├── SPRINT_1_FINAL_REPORT_V3.md
│   │   ├── SPRINT_1_REVIEW.md
│   │   ├── SPRINT_2_DRAFT.md
│   │   ├── SPRINT_2_TASK_PLAN.md
│   │   └── SPRINT_3_DRAFT.md
│   │
│   ├── tasks/                     # 任务分配和追踪（16 个）
│   │   ├── TASK_ASSIGNMENT.md
│   │   ├── PROJECT_BOARD.md
│   │   └── AGENT_*.md（各 Agent 任务和报告）
│   │
│   ├── bugfix/                    # Bug 修复相关（15 个）
│   │   ├── BUGFIX_TASK_V*.md
│   │   ├── BUGFIX_REPORT_V*.md
│   │   ├── BUGFIX_EMERGENCY.md
│   │   └── BUGS_S1.md
│   │
│   ├── test-reports/              # 测试报告（4 个）
│   │   ├── TEST_PLAN_S1.md
│   │   ├── TEST_REPORT_S1.md
│   │   ├── TEST_SUMMARY_S1.md
│   │   └── TEST_EXECUTION_LOG.md
│   │
│   ├── evaluations/               # 评估和反思（6 个）
│   │   ├── TL_REFLECTION_V*.md
│   │   ├── TL_Sprint1_EVALUATION.md
│   │   └── TL_*_20260625.md
│   │
│   ├── changelog/                 # 变更日志（1 个）
│   │   └── CHANGELOG.md
│   │
│   └── other/                     # 其他文档（10 个）
│       ├── GIT_WORKFLOW.md
│       ├── CONTEXT_MANAGEMENT.md
│       └── ...
│
├── README.md                      # 项目主 README
├── USAGE.md                       # 使用说明
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/                           # 源代码
```

---

## 📂 文档目录结构

```
LifeBalance/
├── docs/
│   ├── prd/                    # PRD 需求文档
│   │   ├── PRD.md
│   │   ├── FEATURE_DISCUSSION.md
│   │   └── USER_FEEDBACK.md
│   │
│   ├── architecture/           # 架构设计文档
│   │   ├── ARCHITECTURE.md
│   │   ├── DATA_LAYER_DESIGN.md
│   │   └── SETUP.md
│   │
│   ├── sprints/                # Sprint 规划和报告
│   │   ├── SPRINT_1.md
│   │   ├── SPRINT_1_COMPLETE.md
│   │   ├── SPRINT_1_FINAL_REPORT.md
│   │   ├── SPRINT_1_REVIEW.md
│   │   ├── SPRINT_1_FINAL_VERIFICATION.md
│   │   ├── SPRINT_2_DRAFT.md
│   │   ├── SPRINT_2_TASK_PLAN.md
│   │   └── SPRINT_3_DRAFT.md
│   │
│   ├── tasks/                  # 任务分配和追踪
│   │   ├── TASK_ASSIGNMENT.md
│   │   ├── PROJECT_BOARD.md
│   │   ├── AGENT_1_TASK.md
│   │   ├── AGENT_3_TASK.md
│   │   ├── AGENT_3A_TASK.md
│   │   ├── AGENT_3B_TASK.md
│   │   ├── AGENT_3C_TASK.md
│   │   ├── AGENT_3D_TASK.md
│   │   ├── AGENT_4_TASK.md
│   │   ├── AGENT_6_TASK.md
│   │   ├── AGENT_S2A_TASK.md
│   │   ├── AGENT_S2C_TASK.md
│   │   ├── AGENT_6_REPORT.md
│   │   ├── AGENT_3A_REPORT.md
│   │   ├── AGENT_3B_REPORT.md
│   │   ├── AGENT_3C_REPORT.md
│   │   ├── AGENT_3D_REPORT.md
│   │   ├── AGENT_3_REPORT.md
│   │   ├── AGENT_3_CHECKLIST.md
│   │   ├── AGENT_3D_TASK.md
│   │   └── AGENT_S2A_TASK.md
│   │
│   ├── bugfix/                 # Bug 修复相关
│   │   ├── BUGFIX_TASK.md
│   │   ├── BUGFIX_TASK_V2.md
│   │   ├── BUGFIX_TASK_V4.md
│   │   ├── BUGFIX_TASK_V5.md
│   │   ├── BUGFIX_TASK_V6.md
│   │   ├── BUGFIX_REPORT_S1.md
│   │   ├── BUGFIX_REPORT_USER.md
│   │   ├── BUGFIX_REPORT_V2.md
│   │   ├── BUGFIX_REPORT_V3.md
│   │   ├── BUGFIX_REPORT_V4.md
│   │   ├── BUGFIX_REPORT_V5.md
│   │   ├── BUGFIX_REPORT_V6.md
│   │   ├── BUGFIX_EMERGENCY.md
│   │   └── BUGS_S1.md
│   │
│   ├── test-reports/           # 测试报告
│   │   ├── TEST_PLAN_S1.md
│   │   ├── TEST_REPORT_S1.md
│   │   ├── TEST_SUMMARY_S1.md
│   │   └── TEST_EXECUTION_LOG.md
│   │
│   ├── evaluations/            # 评估和反思
│   │   ├── TL_REFLECTION_V1.md
│   │   ├── TL_REFLECTION_V2.md
│   │   ├── TL_Sprint1_EVALUATION.md
│   │   ├── TL_DAILY_20260625.md
│   │   ├── TL_PROGRESS_20260625.md
│   │   └── TL_REFLECTION_V2.md
│   │
│   ├── changelog/              # 变更日志
│   │   └── CHANGELOG.md
│   │
│   └── other/                  # 其他文档
│       ├── GIT_WORKFLOW.md
│       ├── CONTEXT_MANAGEMENT.md
│       ├── CONTEXT_COMPRESSED.md
│       ├── CONTEXT_SUMMARY.md
│       ├── WeekSummary-VERIFICATION.md
│       ├── SLEEP_LOGIC_REFACTOR.md
│       ├── SLEEP_LOGIC_TASK.md
│       ├── SPRINT1_OPTIMIZATION_TASK.md
│       ├── COMPLETION_SUMMARY.md
│       └── DATA_LAYER_DESIGN.md（复制到 architecture/）
├── README.md
├── package.json
├── tsconfig.json
├── vite.config.ts
└── ...

```

---

## 📊 文档分类统计

| 分类 | 数量 | 说明 |
|------|------|------|
| **prd/** | 3 | PRD、功能讨论、用户反馈 |
| **architecture/** | 3 | 架构设计、数据层、环境配置 |
| **sprints/** | 9 | Sprint 规划和报告 |
| **tasks/** | 16 | 任务分配和进度报告 |
| **bugfix/** | 15 | Bug 修复任务和报告 |
| **test-reports/** | 4 | 测试计划、报告、总结 |
| **evaluations/** | 6 | TL 反思和评估 |
| **changelog/** | 1 | 版本变更日志 |
| **other/** | 10 | 其他杂项文档 |
| **总计** | **67** | - |

---

## ✅ 整理完成验证

**执行时间**：2026-06-25

**根目录剩余文件**：
- README.md（项目主说明）
- USAGE.md（使用说明）

**根目录清理**：✅ 完成

**文档分布**：✅ 9 个分类目录

---

## 🗂️ 文档索引

### PRD 需求文档
- **PRD.md** - 产品需求文档 v0.1
- **FEATURE_DISCUSSION.md** - 功能讨论记录
- **USER_FEEDBACK.md** - 用户反馈追踪（22 条反馈）

### 架构设计
- **ARCHITECTURE.md** - 技术架构设计 v0.1
- **DATA_LAYER_DESIGN.md** - 数据层设计 v1.0
- **SETUP.md** - 开发环境配置指南

### Sprint 规划
- **SPRINT_1.md** - Sprint 1 任务清单
- **SPRINT_1_COMPLETE.md** - Sprint 1 完成总结
- **SPRINT_1_FINAL_REPORT.md** - Sprint 1 最终报告 v2
- **SPRINT_1_REVIEW.md** - Sprint 1 Review 演示流程
- **SPRINT_1_FINAL_VERIFICATION.md** - Sprint 1 最终验证
- **SPRINT_2_DRAFT.md** - Sprint 2 需求草稿
- **SPRINT_2_TASK_PLAN.md** - Sprint 2 详细任务计划
- **SPRINT_3_DRAFT.md** - Sprint 3 需求草稿

### 任务分配
- **TASK_ASSIGNMENT.md** - SubAgents 任务分配 v0.2
- **PROJECT_BOARD.md** - 项目看板
- **AGENT_*_TASK.md** - 各 Agent 任务文件
- **AGENT_*_REPORT.md** - 各 Agent 完成报告

### Bug 修复（15 个）
- **BUGFIX_TASK_V*.md** - Bug 修复任务（V1-V6 + User）
- **BUGFIX_REPORT_V*.md** - Bug 修复报告（V1-V6 + S1 + User）
- **BUGFIX_EMERGENCY.md** - 紧急恢复任务
- **BUGS_S1.md** - Sprint 1 Bug 列表

### 测试报告（4 个）
- **TEST_PLAN_S1.md** - 测试计划
- **TEST_REPORT_S1.md** - 测试报告
- **TEST_SUMMARY_S1.md** - 测试总结
- **TEST_EXECUTION_LOG.md** - 测试执行日志

### 评估反思（6 个）
- **TL_REFLECTION_V*.md** - TL 反思日志
- **TL_Sprint1_EVALUATION.md** - Sprint 1 项目交付评估
- **TL_DAILY_20260625.md** - TL 日报
- **TL_PROGRESS_20260625.md** - TL 进度报告

### 其他
- **CHANGELOG.md** - 版本变更日志
- **GIT_WORKFLOW.md** - Git 工作流
- **CONTEXT_MANAGEMENT.md** - Context 管理策略
- **SLEEP_LOGIC_REFACTOR.md** - 睡眠归属逻辑重构需求
- **SLEEP_LOGIC_TASK.md** - 睡眠归属逻辑实现任务
- **SPRINT1_OPTIMIZATION_TASK.md** - Sprint 1 优化任务
- **COMPLETION_SUMMARY.md** - 完成总结

---

## 🔍 快速查找

### 我要找...
- **需求是什么？** → docs/prd/PRD.md
- **怎么开发环境配置？** → docs/architecture/SETUP.md
- **Sprint 1 做了什么？** → docs/sprints/SPRINT_1_FINAL_REPORT.md
- **这个 Bug 怎么修的？** → docs/bugfix/BUGFIX_REPORT_V*.md
- **用户提了什么反馈？** → docs/prd/USER_FEEDBACK.md
- **项目整体进度？** → docs/tasks/PROJECT_BOARD.md
- **TL 做了什么反思？** → docs/evaluations/TL_REFLECTION_V*.md
- **测试覆盖了什么？** → docs/test-reports/TEST_REPORT_S1.md
- **架构设计是什么？** → docs/architecture/ARCHITECTURE.md
- **数据层怎么实现的？** → docs/architecture/DATA_LAYER_DESIGN.md

---

## 📝 文档维护原则

### 文档更新规则
1. **PRD 更新**：每次需求变更必须更新 PRD
2. **Sprint 报告**：每个 Sprint 结束后更新
3. **Bug 报告**：每个 Bug 修复后更新
4. **任务报告**：每个 Agent 完成后更新

### 文档命名规范
- **PRD 相关**：`*.md`（根目录或 prd/）
- **Sprint 相关**：`SPRINT_*.md` → sprints/
- **任务相关**：`*_TASK.md`, `*_REPORT.md` → tasks/
- **Bug 相关**：`BUGFIX_*.md` → bugfix/
- **测试相关**：`TEST_*.md` → test-reports/
- **评估反思**：`TL_*`, `*_EVALUATION.md` → evaluations/

---

*文档版本*：v0.1
*整理时间*：2026-06-25
*整理人*：TL（Claude）
