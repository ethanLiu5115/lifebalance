# Agent BUG-FITNESS-2 任务：修复本周卡片显示（移除"日均分钟"）

**创建时间**：2026-06-28  
**TL**：Claude  
**优先级**：🔴 High  
**预计时间**：30 分钟

---

## 🎯 任务目标

修复本周数据中健身卡片的显示问题，移除"日均 XX 分钟"的显示（因为健身只记录次数，不记录时间）。

---

## 📋 具体工作

### 文件：src/components/Dashboard/WeekSummary.tsx

**位置**：第260-278行，健身卡片的显示逻辑

**当前问题**：
```typescript
<div className="text-right">
  <p className="font-semibold text-gray-900">{displayActual}</p>
  <p className="text-xs text-gray-500">日均 {formatDuration(dailyAvg)}</p>  {/* ❌ 健身不应该显示这个 */}
</div>
```

**修改后**：
```typescript
<div className="text-right">
  <p className="font-semibold text-gray-900">{displayActual}</p>
  {/* ✅ 健身不显示"日均"，其他分类显示 */}
  {category.id !== 'fitness' && (
    <p className="text-xs text-gray-500">日均 {formatDuration(dailyAvg)}</p>
  )}
</div>
```

---

## ✅ 验收标准

### 显示效果验证

**本周数据（WeekSummary）- 健身卡片**：
- ✅ 显示：`0次`（实际值）
- ✅ 显示：`5次`（目标值）
- ✅ **不显示**："日均 XX 分钟" ❌
- ✅ 显示进度条和状态（❌ 或 ✅）

**本周数据（WeekSummary）- 其他卡片**：
- ✅ 求职：仍然显示"日均 XX 分钟"
- ✅ 睡眠：仍然显示"日均 XX 分钟"

---

## 📊 测试步骤

1. **启动开发服务器**：
   ```bash
   npm run dev
   ```

2. **进入"本周"标签页**

3. **检查健身卡片**：
   - ✅ 只显示"0次"（实际值）
   - ✅ 只显示"5次"（目标值）
   - ✅ **不显示**"日均 0分钟"或类似文字

4. **检查其他卡片**：
   - ✅ 求职、睡眠等仍然显示"日均 XX 分钟"

---

**完成后输出文件**：`BUGFITNESS2_OUTPUT.md`
