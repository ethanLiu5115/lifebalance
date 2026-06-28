# 文档同步任务 - Sprint 1 完成

**任务类型**：文档同步
**优先级**：🟡 P1（确保文档与实际一致）
**分配给**：TL（Claude）
**预计时间**：30-60 分钟

---

## 📋 任务背景

**问题**：
根据 `TL_Sprint1_EVALUATION.md` 评估，发现文档与实际实现不一致：

1. **PRD.md** 未更新睡眠归属逻辑变更
2. **DATA_LAYER_DESIGN.md** 超前设计（描述未实现的优化）
3. **ARCHITECTURE.md** 包含未实现的模块（3 个 Store 只实现了 1 个）

**目标**：
在进入 Sprint 2 前，同步文档与实际实现。

---

## 📝 任务清单

### 1. 更新 PRD.md

**文件**：`docs/prd/PRD.md`

**需要更新的内容**：

**睡眠归属逻辑**（第 36, 54, 72 行）：
```markdown
// 修改前
- 睡眠稳定：平均睡眠时长 4.5-5小时（按自然日统计：凌晨1点睡算作昨天的睡眠）
- 睡眠时间：按自然日统计（凌晨时段计入前一天）

// 修改后
- 睡眠稳定：平均睡眠时长 4.5-5小时（按录入时间归属到当天）
- 睡眠时间：按录入时间归属到当天，不做特殊处理
```

**删除或标记为废弃**：
- 赛程页面相关描述（第 107-116 行）
- 标记为" Sprint 1 决定暂时不做"

**更新 MVP 功能清单**（第 238-250 行）：
- 移除计时器功能描述
- "补录" → "录入"

---

### 2. 同步 DATA_LAYER_DESIGN.md

**文件**：`docs/architecture/DATA_LAYER_DESIGN.md`

**需要更新的内容**：

**查询函数描述**：
```markdown
// 修改前（超前设计）
export const getTodayData = () => {
  // 复杂的查询优化逻辑
}

// 修改后（反映实际）
export const getTodayData = () => {
  const today = new Date().toISOString().split('T')[0]
  const entries = storage.get<TimeEntry[]>(STORAGE_KEYS.TIME_ENTRIES) || []
  return {
    entries: entries.filter(e => e.startTime.startsWith(today)),
    goals
  }
}
```

**标记为"计划功能"**：
- 查询优化建议 → "计划功能，待实现"
- 数据迁移 V1→V2 → "计划功能，实际只做了 V3→V4"
- 错误处理建议 → "计划功能，实际使用简单实现"

---

### 3. 同步 ARCHITECTURE.md

**文件**：`docs/architecture/ARCHITECTURE.md`

**需要更新的内容**：

**状态管理**（第 193-239 行）：
```markdown
// 修改前（超前设计）
### Zustand Store 架构
- timeStore
- goalStore
- uiStore

// 修改后（反映实际）
### Zustand Store 架构（Sprint 1 实现）
- ✅ timeStore（已实现）
- ⏸️ goalStore（计划中，Sprint 2）
- ⏸️ uiStore（计划中，Sprint 2）
```

**技术选型**：
- Recharts → "计划使用，Sprint 2 实现"
- Vitest → "计划使用，Sprint 2 加入单元测试"
- 3 个 Store → "Sprint 1 只实现了 timeStore"

---

### 4. 创建文档更新报告

创建 `DOCS_SYNC_REPORT.md`，包含：
- 更新的文档列表
- 主要变更点
- 文档与实际符合度对比

---

## ✅ 完成标准

- [ ] PRD.md 已更新（睡眠归属逻辑、移除赛程、"补录"→"录入"）
- [ ] DATA_LAYER_DESIGN.md 已同步（标记计划功能）
- [ ] ARCHITECTURE.md 已同步（标记未实现模块）
- [ ] 创建了文档更新报告
- [ ] 文档符合度从 ~40% 提升到 ~80%

---

## 📚 参考文档

- **评估报告**：`docs/evaluations/TL_Sprint1_EVALUATION.md`
- **PRD**：`docs/prd/PRD.md`
- **数据层设计**：`docs/architecture/DATA_LAYER_DESIGN.md`
- **架构设计**：`docs/architecture/ARCHITECTURE.md`

---

## ⚠️ 重要提示

1. **只更新已实现的内容**
   - 未实现的功能标记为"计划中"
   - 不要删除未实现的功能描述

2. **保留文档结构**
   - 不改变文档的整体结构
   - 只更新具体内容

3. **创建变更记录**
   - 记录每个文档的更新点
   - 便于后续追溯

---

*文档版本*：v0.1
*创建时间*：2026-06-25
*状态*：待执行
