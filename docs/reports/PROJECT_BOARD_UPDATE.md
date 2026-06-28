# PROJECT_BOARD 更新建议

## 需要添加的最新任务

### Sprint 2+ 紧急修复 - 显示逻辑重构（2026-06-28 12:40）

**任务完成情况**：
- ✅ 将求职/睡眠/观赛从"时间目标"改为"次数目标"
- ✅ 比赛分析保持时间上限显示
- ✅ 彻底删除健身卡片"30分钟"残留

**已完成**：
- `DailyStats.counts` - 统计每个分类的条目数
- `WeeklyStats.counts` - 汇总本周次数
- 今日标签页：求职5次/睡眠1次/观赛3次
- 本周标签页：求职35次/睡眠7次/观赛21次
- 比赛分析：显示"上限"而不是"目标"
- TypeScript 编译通过 ✅
- Vite 构建通过 ✅

**完成时间**：2026-06-28 12:40

---

## PROJECT_BOARD.md 更新内容

在第48行"最新动态"部分添加：
```markdown
- ✅ **Sprint 2+ 紧急修复 & 重构全部完成**（2026-06-28 12:40）
  - ✅ Agent Refactor-1：重构柱状图为7天达标打卡
  - ✅ Agent Refactor-2：简化目标设置页面
  - ✅ Agent Refactor-3：修复硬编码目标值
  - ✅ Agent BUG-FITNESS-1/2/3：健身显示问题修复
  - ✅ Agent URGENT-DISPLAY：紧急修复今日显示
  - ✅ Agent REFACTOR-1/2/3：健身数据统计重构
  - ✅ Agent DISPLAY-REFACTOR：显示逻辑重构（次数导向）
  - 🎯 所有编译通过，验收通过
```

