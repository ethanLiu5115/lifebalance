# Sprint 3 - 数据导出功能（简化版）

**版本**：v1.0  
**规划时间**：2026-06-28  
**预计启动**：2026-06-28（立即启动）  
**预计完成**：2026-06-28（2小时内）  
**优先级**：🟡 P1

---

## 🎯 Sprint 3 目标

**单一目标**：添加数据导出/导入功能，方便用户备份和迁移数据。

**为什么这个功能重要？**
- 解决 LocalStorage 数据易丢失的问题
- 用户可以定期备份数据
- 换设备/换浏览器时可以迁移数据
- 给用户安全感（不怕数据丢失）

---

## 📋 任务清单

### 任务 1：数据导出功能

**目标**：允许用户导出所有数据为 JSON 文件

**功能描述**：
1. 在"设置"页面添加"导出数据"按钮
2. 点击后下载 JSON 文件（包含所有数据）
3. 文件名格式：`lifebalance_backup_YYYY-MM-DD.json`

**数据结构**：
```json
{
  "version": "1.0.0",
  "exportedAt": "2026-06-28T12:00:00.000Z",
  "data": {
    "entries": [...],      // 时间记录
    "dailyGoals": [...],   // 每日目标
    "weeklyStats": {...},  // 本周统计（可选）
    "userSettings": {...}  // 用户设置
  }
}
```

**验收标准**：
- [ ] 点击"导出数据"按钮下载 JSON 文件
- [ ] 文件包含所有必要数据
- [ ] 文件名包含日期
- [ ] 下载时显示提示信息

---

### 任务 2：数据导入功能

**目标**：允许用户从 JSON 文件恢复数据

**功能描述**：
1. 在"设置"页面添加"导入数据"按钮
2. 点击后选择 JSON 文件
3. 验证文件格式
4. 提示用户"导入将覆盖当前数据，是否继续？"
5. 确认后恢复数据并刷新页面

**验证逻辑**：
```typescript
// 检查文件格式
if (!data.version || !data.data) {
  throw new Error('无效的备份文件格式');
}

// 检查必要字段
if (!data.data.entries || !data.data.dailyGoals) {
  throw new Error('备份文件不完整');
}
```

**验收标准**：
- [ ] 可以选择 JSON 文件
- [ ] 验证文件格式正确性
- [ ] 显示确认对话框
- [ ] 导入成功后刷新页面
- [ ] 导入失败时显示错误信息

---

### 任务 3：数据统计显示

**目标**：在"设置"页面显示当前数据统计

**功能描述**：
在设置页面显示：
- 总记录数
- 数据大小（KB/MB）
- 上次备份时间（如果有）

**验收标准**：
- [ ] 显示总记录数
- [ ] 显示数据大小
- [ ] 显示上次备份时间

---

## 📁 需要修改的文件

### 1. `src/components/Settings/GoalConfig.tsx`（或其他设置页面）

**添加导出/导入按钮**：
```typescript
<div className="space-y-4">
  <h3 className="text-lg font-semibold">数据管理</h3>
  
  {/* 数据统计 */}
  <div className="text-sm text-gray-600">
    <p>总记录数：{stats.totalEntries} 条</p>
    <p>数据大小：{stats.size} KB</p>
    <p>上次备份：{stats.lastBackup || '从未'}</p>
  </div>
  
  {/* 导出按钮 */}
  <button
    onClick={handleExport}
    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
  >
    导出数据
  </button>
  
  {/* 导入按钮 */}
  <div>
    <label className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 cursor-pointer">
      导入数据
      <input
        type="file"
        accept=".json"
        onChange={handleImport}
        className="hidden"
      />
    </label>
  </div>
</div>
```

### 2. `src/lib/storage.ts`（或新文件 `src/lib/backup.ts`）

**添加导出/导入函数**：
```typescript
/**
 * 导出所有数据
 */
export function exportData(): void {
  const data = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      entries: TimeEntryStorage.getAll(),
      dailyGoals: DailyGoalStorage.getAll(),
      userSettings: UserSettingsStorage.get(),
    }
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lifebalance_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  // 保存上次备份时间
  localStorage.setItem('lifebalance_last_backup', new Date().toISOString());
}

/**
 * 导入数据
 */
export function importData(jsonString: string): void {
  const data = JSON.parse(jsonString);
  
  // 验证版本
  if (!data.version || !data.data) {
    throw new Error('无效的备份文件格式');
  }
  
  // 恢复数据
  if (data.data.entries) {
    localStorage.setItem('lifebalance_time_entries', JSON.stringify(data.data.entries));
  }
  if (data.data.dailyGoals) {
    localStorage.setItem('lifebalance_daily_goals', JSON.stringify(data.data.dailyGoals));
  }
  if (data.data.userSettings) {
    localStorage.setItem('lifebalance_user_settings', JSON.stringify(data.data.userSettings));
  }
  
  // 保存导入时间
  localStorage.setItem('lifebalance_last_import', new Date().toISOString());
}
```

---

## ✅ 验收标准

### 功能验收
- [ ] 可以导出数据为 JSON 文件
- [ ] 可以导入 JSON 文件恢复数据
- [ ] 数据统计显示正确
- [ ] 错误处理完善（无效文件提示）

### 代码质量
- [ ] TypeScript 编译通过（0 errors）
- [ ] ESLint 检查通过
- [ ] 代码注释清晰

### 用户体验
- [ ] 导出时显示成功提示
- [ ] 导入前显示确认对话框
- [ ] 导入失败时显示错误信息
- [ ] 导入成功后自动刷新

---

## 📝 不包含在 Sprint 3 的功能

以下功能**暂不实现**（未来评估）：
- ❌ 自动备份到云端
- ❌ 增量备份
- ❌ 备份历史版本
- ❌ 数据加密
- ❌ 自动同步

---

## 🎯 完成后的下一步

Sprint 3 完成后：
1. ✅ **MVP 可以部署上线**
2. 📊 **收集用户反馈**
3. 🔄 **根据反馈决定是否继续开发**

---

*最后更新：2026-06-28*  
*文档版本：v1.0*
