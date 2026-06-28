# Bug 修复任务 V4 - Sprint 1 Review 发现

**任务来源**：Product Owner Sprint 1 Review 测试反馈
**优先级**：🔴 P0（影响数据准确性和用户体验）
**分配给**：待定 SubAgent
**预计时间**：30-60 分钟

---

## 🐛 待修复 Bug 列表

### BUG-010 🔴 P0：本周日均计算错误

**问题描述**：
本周数据看板的"日均时长"计算有误，无论本周有多少天数据，都硬编码除以 7。

**影响**：
- 如果本周只有 3 天数据，总时长 180 分钟
- 错误显示：180 ÷ 7 = 26 分钟/天
- 正确应该是：180 ÷ 3 = 60 分钟/天

**技术细节**：
- 文件：`src/components/Dashboard/WeekSummary.tsx`
- 第 185 行：`{formatDuration(Math.round(totalDuration / 7))}`
- 第 196 行：`const dailyAvg = Math.round(duration / 7);`

**修复要求**：
1. 计算实际有数据的天数（activeDays）
2. 使用实际天数作为分母（最少为 1，避免除以 0）
3. 所有日均计算（总览卡片 + 各分类卡片）都要同步修复

---

### BUG-011 🔴 P0：今日看板重复显示分析时间

**问题描述**：
今日数据看板同时显示了两个分析相关的卡片，造成界面混乱和用户困惑。

**当前显示**：
1. 灰色的"分析"占位卡片（显示"暂无目标"）
2. 彩色的"分析时间额度"卡片（显示额度使用情况）

**期望显示**：
只显示一个"分析时间额度"卡片，移除重复的"分析"分类卡片。

**技术细节**：
- 文件：`src/components/Dashboard/TodaySummary.tsx`
- `CATEGORIES` 数组中包含 `worldcup_analysis` 条目（第 50-56 行）
- 独立的"分析时间额度"卡片在第 167-241 行

**修复要求**：
1. 从 `CATEGORIES` 数组中删除 `worldcup_analysis` 条目
2. 保留"分析时间额度"独立卡片
3. 确保删除后，分析时间信息仍然完整显示在独立卡片中

---

## ✅ 完成标准

- [ ] BUG-010：本周日均计算使用实际活跃天数
- [ ] BUG-011：今日看板只显示一个分析时间卡片
- [ ] 代码通过 ESLint（0 errors）
- [ ] TypeScript 构建成功（0 errors）
- [ ] Vite 构建成功
- [ ] 输出修复报告到 `BUGFIX_REPORT_V4.md`

---

## 📚 参考文档

- **Bug 报告 V3**：`BUGFIX_REPORT_V3.md`（包含详细问题描述）
- **今日看板**：`src/components/Dashboard/TodaySummary.tsx`
- **本周看板**：`src/components/Dashboard/WeekSummary.tsx`

---

## 🔍 验证步骤

### 验证 BUG-010
1. 补录 3 条不同日期的记录（总计 180 分钟）
2. 查看本周看板
3. 日均应显示 60 分钟（180 ÷ 3）

### 验证 BUG-011
1. 补录一些分析时间
2. 查看今日看板
3. 应只看到一个"分析时间额度"卡片
4. 不应再有灰色的"分析"占位卡片

---

*文档版本：v0.1*  
*最后更新：2026-06-25*  
*状态：待分配 SubAgent 修复*
