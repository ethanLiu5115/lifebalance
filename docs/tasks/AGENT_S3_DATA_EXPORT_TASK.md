# SubAgent 任务：Sprint 3 - 数据导出功能

## 任务背景

LifeBalance 项目已完成 MVP，现在需要添加数据导出/导入功能，方便用户备份和迁移数据。

**核心目标**：
- 解决 LocalStorage 数据易丢失的问题
- 用户可以定期备份数据
- 换设备/换浏览器时可以迁移数据

---

## 任务文件

请读取 `/Users/liuyifei/PycharmProjects/LifeBalance/SPRINT_3_SIMPLE.md`

---

## 需要修改的文件

### 1. 检查现有设置页面

**查找设置页面**：
```bash
find src -name "*GoalConfig*" -o -name "*Settings*" -o -name "*Setting*"
```

**可能的位置**：
- `src/components/Settings/GoalConfig.tsx`
- `src/components/Settings/index.tsx`
- `src/pages/Settings.tsx`

**如果不存在**：创建新的设置页面 `src/components/Settings/DataManagement.tsx`

### 2. 创建备份功能模块

**新文件**：`src/lib/backup.ts`

**功能**：
- `exportData()` - 导出所有数据为 JSON
- `importData(jsonString)` - 从 JSON 恢复数据
- `getDataStats()` - 获取数据统计信息

### 3. 在设置页面添加 UI

**位置**：找到现有的设置页面，在"目标设置"下方添加"数据管理"区块

**包含**：
- 数据统计显示（记录数、大小、上次备份时间）
- "导出数据"按钮
- "导入数据"按钮 + 文件选择器
- 确认对话框（导入时）
- 成功/失败提示

---

## 技术实现

### 数据结构

```typescript
interface BackupData {
  version: string;           // 版本号
  exportedAt: string;        // 导出时间
  data: {
    entries: TimeEntry[];           // 时间记录
    dailyGoals: DailyGoal[];        // 每日目标
    userSettings: UserSettings;     // 用户设置
  };
}
```

### 核心函数

```typescript
// 导出数据
export function exportData(): void {
  const backupData: BackupData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    data: {
      entries: TimeEntryStorage.getAll(),
      dailyGoals: DailyGoalStorage.getAll(),
      userSettings: UserSettingsStorage.get(),
    }
  };
  
  // 创建下载
  const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lifebalance_backup_${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  
  // 保存备份时间
  localStorage.setItem('lifebalance_last_backup', new Date().toISOString());
}

// 导入数据
export function importData(jsonString: string): void {
  const data = JSON.parse(jsonString);
  
  // 验证格式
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

// 获取数据统计
export function getDataStats() {
  const entries = TimeEntryStorage.getAll();
  const dataStr = JSON.stringify({
    entries,
    dailyGoals: DailyGoalStorage.getAll(),
    userSettings: UserSettingsStorage.get(),
  });
  const sizeKB = new Blob([dataStr]).size / 1024;
  
  return {
    totalEntries: entries.length,
    sizeKB: Math.round(sizeKB * 100) / 100,
    lastBackup: localStorage.getItem('lifebalance_last_backup'),
    lastImport: localStorage.getItem('lifebalance_last_import'),
  };
}
```

---

## UI 实现

### 设置页面添加数据管理区块

```typescript
<div className="space-y-4">
  <h3 className="text-lg font-semibold">数据管理</h3>
  
  {/* 数据统计 */}
  <Card>
    <CardBody>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-600">总记录数：</span>
          <span className="font-semibold">{stats.totalEntries} 条</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">数据大小：</span>
          <span className="font-semibold">{stats.sizeKB} KB</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">上次备份：</span>
          <span className="font-semibold">
            {stats.lastBackup ? format(new Date(stats.lastBackup), 'yyyy-MM-dd HH:mm') : '从未'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">上次导入：</span>
          <span className="font-semibold">
            {stats.lastImport ? format(new Date(stats.lastImport), 'yyyy-MM-dd HH:mm') : '从未'}
          </span>
        </div>
      </div>
    </CardBody>
  </Card>
  
  {/* 导出按钮 */}
  <button
    onClick={handleExport}
    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
  >
    导出数据
  </button>
  
  {/* 导入按钮 */}
  <label className="block w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors cursor-pointer text-center">
    导入数据
    <input
      type="file"
      accept=".json"
      onChange={handleImport}
      className="hidden"
    />
  </label>
</div>
```

---

## 验收标准

### 功能验收
- [ ] 可以导出数据为 JSON 文件
- [ ] 导出的 JSON 包含所有必要数据
- [ ] 文件名格式正确：`lifebalance_backup_YYYY-MM-DD.json`
- [ ] 可以选择 JSON 文件导入
- [ ] 导入时验证文件格式
- [ ] 显示确认对话框
- [ ] 导入成功后刷新页面
- [ ] 导入失败时显示错误信息
- [ ] 数据统计显示正确

### 代码质量
- [ ] TypeScript 编译通过（0 errors）
- [ ] ESLint 检查通过
- [ ] 代码注释清晰

### 用户体验
- [ ] 导出时显示成功提示（toast）
- [ ] 导入前显示确认对话框
- [ ] 导入失败时显示错误提示
- [ ] 导入成功后提示并刷新

---

## 重要提示

1. **备份现有代码**：确保可以回滚
2. **充分测试**：导出后再导入，验证数据完整性
3. **错误处理**：所有可能的错误都要捕获并提示
4. **用户体验**：操作要简单明了

---

## 提交要求

完成后创建报告文件：`SPRINT3_DATA_EXPORT_OUTPUT.md`

**报告格式**：
```markdown
# Sprint 3 - 数据导出功能完成报告

## 修改文件清单
- 新增：src/lib/backup.ts
- 修改：src/components/Settings/GoalConfig.tsx

## 功能说明
- 导出数据：点击按钮下载 JSON 文件
- 导入数据：选择 JSON 文件恢复数据
- 数据统计：显示记录数、大小、备份时间

## 测试结果
- TypeScript 编译：✅ 通过
- ESLint：✅ 通过
- 功能测试：✅ 通过

## 截图（可选）
```

---

**完成后告诉我**：任务完成 + 创建了哪个报告文件 + 是否通过编译
