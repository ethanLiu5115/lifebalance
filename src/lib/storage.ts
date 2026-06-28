/**
 * LifeBalance - LocalStorage 数据层
 *
 * 包含：
 * - Storage: 通用 LocalStorage 封装
 * - TimeEntryStorage: 时间记录 CRUD
 * - DailyGoalStorage: 每日目标管理
 * - ProgressiveGoalStorage: 渐进式目标管理
 * - WorldCupMatchStorage: 世界杯比赛管理
 * - UserSettingsStorage: 用户设置管理
 */

import type {
  TimeEntry,
  DailyGoal,
  ProgressiveGoal,
  WorldCupMatch,
  UserSettings,
  ApiResponse,
  BackupData,
} from '../types';
import { DEFAULT_PROGRESSIVE_GOAL, DEFAULT_USER_SETTINGS } from '../types';

// ========== Storage Keys ==========

// const STORAGE_KEYS = {
//   TIME_ENTRIES: 'lifebalance_time_entries',
//   DAILY_GOALS: 'lifebalance_daily_goals',
//   PROGRESSIVE_CONFIG: 'lifebalance_progressive_config',
//   MATCH_PLANS: 'lifebalance_match_plans',
//   USER_SETTINGS: 'lifebalance_settings',
//   DATA_VERSION: 'lifebalance_data_version',
// } as const

// ========== Storage 单例类 ==========

/**
 * LocalStorage 封装类
 *
 * 特性：
 * - 类型安全的读写操作
 * - 自动序列化/反序列化
 * - 统一的错误处理
 * - 数据版本管理
 * - 批量操作支持
 */
export class Storage {
  private static instance: Storage;
  private readonly prefix = 'lifebalance_';
  private dataVersion: number;

  private constructor() {
    this.dataVersion = this.getStoredDataVersion();
  }

  /**
   * 单例模式获取实例
   */
  public static getInstance(): Storage {
    if (!Storage.instance) {
      Storage.instance = new Storage();
    }
    return Storage.instance;
  }

  /**
   * 获取存储的数据版本号
   */
  private getStoredDataVersion(): number {
    try {
      const version = localStorage.getItem(`${this.prefix}data_version`);
      return version ? parseInt(version, 10) : 0;
    } catch {
      return 0;
    }
  }

  /**
   * 获取当前数据版本
   */
  public getCurrentVersion(): number {
    return this.dataVersion;
  }

  /**
   * 更新存储的数据版本号
   */
  public setStoredDataVersion(version: number): void {
    try {
      localStorage.setItem(`${this.prefix}data_version`, version.toString());
    } catch (error) {
      console.error('Failed to update data version:', error);
    }
  }

  /**
   * 通用读取方法
   *
   * @param key - 存储键（不含前缀）
   * @returns 解析后的数据，失败返回 null
   */
  public get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`${this.prefix}${key}`);
      if (!item) return null;

      const parsed = JSON.parse(item);

      // 数据验证
      if (this.validateData(key, parsed)) {
        return parsed as T;
      }

      console.warn(`Data validation failed for key: ${key}`);
      return null;
    } catch (error) {
      console.error(`Failed to read from localStorage [${key}]:`, error);
      return null;
    }
  }

  /**
   * 通用写入方法
   *
   * @param key - 存储键（不含前缀）
   * @param value - 要写入的数据
   * @returns 是否写入成功
   */
  public set<T>(key: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(`${this.prefix}${key}`, serialized);
      return true;
    } catch (error) {
      console.error(`Failed to write to localStorage [${key}]:`, error);
      return false;
    }
  }

  /**
   * 删除指定键的数据
   *
   * @param key - 存储键（不含前缀）
   */
  public remove(key: string): void {
    try {
      localStorage.removeItem(`${this.prefix}${key}`);
    } catch (error) {
      console.error(`Failed to remove from localStorage [${key}]:`, error);
    }
  }

  /**
   * 清空所有 LifeBalance 数据
   */
  public clearAll(): void {
    try {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key);
        }
      });
      this.dataVersion = 0;
    } catch (error) {
      console.error('Failed to clear localStorage:', error);
    }
  }

  /**
   * 数据验证（基础实现）
   */
  private validateData(_key: string, data: unknown): boolean {
    if (data === null || data === undefined) {
      return false;
    }

    switch (_key) {
      case 'time_entries':
        return Array.isArray(data) && data.every(this.isValidTimeEntry);
      case 'daily_goals':
        return typeof data === 'object' && Object.values(data).every(this.isValidDailyGoal);
      case 'progressive_config':
        return this.isValidProgressiveGoal(data);
      case 'match_plans':
        return Array.isArray(data) && data.every(this.isValidWorldCupMatch);
      case 'user_settings':
        return this.isValidUserSettings(data);
      default:
        return true;
    }
  }

  private isValidTimeEntry(entry: unknown): boolean {
    if (typeof entry !== 'object' || entry === null) return false;
    const e = entry as Record<string, unknown>;
    return (
      typeof e.id === 'string' &&
      ['job', 'worldcup_watch', 'worldcup_analysis', 'sleep', 'fitness'].includes(
        e.category as string
      ) &&
      typeof e.startTime === 'string' &&
      typeof e.endTime === 'string' &&
      typeof e.duration === 'number' &&
      e.duration >= 0 &&
      typeof e.createdAt === 'string'
    );
  }

  private isValidDailyGoal(goal: unknown): boolean {
    if (typeof goal !== 'object' || goal === null) return false;
    const g = goal as Record<string, unknown>;
    return (
      typeof g.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(g.date) &&
      typeof g.jobTarget === 'number' &&
      typeof g.sleepTarget === 'number' &&
      typeof g.fitnessTarget === 'number'
    );
  }

  private isValidProgressiveGoal(config: unknown): boolean {
    if (typeof config !== 'object' || config === null) return false;
    const c = config as Record<string, unknown>;
    return (
      typeof c.id === 'string' &&
      typeof c.currentJobTarget === 'number' &&
      typeof c.adjustmentRule === 'object'
    );
  }

  private isValidWorldCupMatch(match: unknown): boolean {
    if (typeof match !== 'object' || match === null) return false;
    const m = match as Record<string, unknown>;
    return (
      typeof m.id === 'string' &&
      typeof m.teamA === 'string' &&
      typeof m.teamB === 'string' &&
      typeof m.matchTime === 'string'
    );
  }

  private isValidUserSettings(settings: unknown): boolean {
    if (typeof settings !== 'object' || settings === null) return false;
    const s = settings as Record<string, unknown>;
    return (
      typeof s.id === 'string' &&
      typeof s.sleepTarget === 'number' &&
      typeof s.fitnessTargetPerWeek === 'number'
    );
  }
}

/**
 * 全局 Storage 实例
 */
export const storage = Storage.getInstance();

// ========== TimeEntryStorage ==========

/**
 * 时间记录专用操作
 */
export class TimeEntryStorage {
  /**
   * 获取所有时间记录
   */
  static getAll(): TimeEntry[] {
    return storage.get<TimeEntry[]>('time_entries') || [];
  }

  /**
   * 根据 ID 获取时间记录
   */
  static getById(id: string): TimeEntry | null {
    const entries = this.getAll();
    return entries.find((e) => e.id === id) || null;
  }

  /**
   * 添加时间记录
   *
   * @param entry - 时间记录（不含 id, createdAt, updatedAt）
   * @returns ApiResponse 包含完整的时间记录
   */
  static add(entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>): ApiResponse<TimeEntry> {
    try {
      const entries = this.getAll();
      const newEntry: TimeEntry = {
        ...entry,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      entries.push(newEntry);
      const success = storage.set('time_entries', entries);

      return success
        ? { success: true, data: newEntry }
        : { success: false, error: 'Failed to save entry' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 更新时间记录
   *
   * @param id - 记录 ID
   * @param updates - 要更新的字段
   * @returns 更新后的记录
   */
  static update(id: string, updates: Partial<TimeEntry>): ApiResponse<TimeEntry> {
    try {
      const entries = this.getAll();
      const index = entries.findIndex((e) => e.id === id);

      if (index === -1) {
        return { success: false, error: 'Entry not found' };
      }

      entries[index] = {
        ...entries[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };

      const success = storage.set('time_entries', entries);
      return success
        ? { success: true, data: entries[index] }
        : { success: false, error: 'Failed to update entry' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 删除时间记录
   *
   * @param id - 记录 ID
   * @returns 是否删除成功
   */
  static delete(id: string): ApiResponse<boolean> {
    try {
      const entries = this.getAll();
      const filtered = entries.filter((e) => e.id !== id);
      const success = storage.set('time_entries', filtered);

      return { success, data: success };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 生成唯一 ID
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

// ========== DailyGoalStorage ==========

/**
 * 每日目标专用操作
 */
export class DailyGoalStorage {
  /**
   * 获取指定日期的目标
   *
   * @param date - 日期（YYYY-MM-DD）
   */
  static getByDate(date: string): DailyGoal | null {
    const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {};
    return goals[date] || null;
  }

  /**
   * 获取日期范围内的目标
   *
   * @param startDate - 开始日期（YYYY-MM-DD）
   * @param endDate - 结束日期（YYYY-MM-DD）
   */
  static getByDateRange(startDate: string, endDate: string): DailyGoal[] {
    const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {};
    const result: DailyGoal[] = [];

    // 解析为本地日期（避免时区偏移）
    const parseLocalDate = (dateStr: string): Date => {
      const [year, month, day] = dateStr.split('-').map(Number);
      return new Date(year, month - 1, day);
    };

    const current = parseLocalDate(startDate);
    const end = parseLocalDate(endDate);

    while (current <= end) {
      // 使用本地日期字符串作为键（与保存时一致）
      const dateStr = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(current.getDate()).padStart(2, '0')}`;
      if (goals[dateStr]) {
        result.push(goals[dateStr]);
      }
      current.setDate(current.getDate() + 1);
    }

    return result;
  }

  /**
   * 保存或更新每日目标
   *
   * @param goal - 目标数据
   * @returns 是否保存成功
   */
  static save(goal: DailyGoal): ApiResponse<DailyGoal> {
    try {
      const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {};
      goals[goal.date] = goal;
      const success = storage.set('daily_goals', goals);

      return success
        ? { success: true, data: goal }
        : { success: false, error: 'Failed to save goal' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 批量更新目标
   *
   * @param goals - 目标数组
   * @returns 是否更新成功
   */
  static batchSave(goals: DailyGoal[]): ApiResponse<boolean> {
    try {
      const existingGoals = storage.get<Record<string, DailyGoal>>('daily_goals') || {};

      goals.forEach((goal) => {
        existingGoals[goal.date] = goal;
      });

      const success = storage.set('daily_goals', existingGoals);
      return { success, data: success };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 删除指定日期的目标
   *
   * @param date - 日期（YYYY-MM-DD）
   */
  static delete(date: string): ApiResponse<boolean> {
    try {
      const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {};
      delete goals[date];
      const success = storage.set('daily_goals', goals);

      return { success, data: success };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }
}

// ========== ProgressiveGoalStorage ==========

/**
 * 渐进式目标配置专用操作
 */
export class ProgressiveGoalStorage {
  /**
   * 获取渐进式目标配置
   */
  static get(): ProgressiveGoal | null {
    return storage.get<ProgressiveGoal>('progressive_config');
  }

  /**
   * 保存配置
   */
  static save(config: ProgressiveGoal): ApiResponse<ProgressiveGoal> {
    const success = storage.set('progressive_config', config);
    return success
      ? { success: true, data: config }
      : { success: false, error: 'Failed to save progressive config' };
  }

  /**
   * 重置为默认配置
   */
  static reset(): ApiResponse<ProgressiveGoal> {
    return this.save({ ...DEFAULT_PROGRESSIVE_GOAL });
  }
}

// ========== WorldCupMatchStorage ==========

/**
 * 世界杯比赛专用操作
 */
export class WorldCupMatchStorage {
  /**
   * 获取所有比赛
   */
  static getAll(): WorldCupMatch[] {
    return storage.get<WorldCupMatch[]>('match_plans') || [];
  }

  /**
   * 添加比赛
   */
  static add(
    match: Omit<WorldCupMatch, 'id' | 'createdAt' | 'updatedAt'>
  ): ApiResponse<WorldCupMatch> {
    try {
      const matches = this.getAll();
      const newMatch: WorldCupMatch = {
        ...match,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      matches.push(newMatch);
      const success = storage.set('match_plans', matches);

      return success
        ? { success: true, data: newMatch }
        : { success: false, error: 'Failed to save match' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 批量导入比赛
   */
  static bulkImport(matches: WorldCupMatch[]): ApiResponse<boolean> {
    try {
      const success = storage.set('match_plans', matches);
      return { success, data: success };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  private static generateId(): string {
    return `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

// ========== UserSettingsStorage ==========

/**
 * 用户设置专用操作
 */
export class UserSettingsStorage {
  /**
   * 获取用户设置
   */
  static get(): UserSettings {
    return storage.get<UserSettings>('user_settings') || DEFAULT_USER_SETTINGS;
  }

  /**
   * 保存设置
   */
  static save(settings: Partial<UserSettings>): ApiResponse<UserSettings> {
    try {
      const current = this.get();
      const updated = {
        ...current,
        ...settings,
        updatedAt: new Date().toISOString(),
      };

      const success = storage.set('user_settings', updated);
      return success
        ? { success: true, data: updated }
        : { success: false, error: 'Failed to save settings' };
    } catch (error) {
      return { success: false, error: String(error) };
    }
  }

  /**
   * 重置为默认设置
   */
  static reset(): ApiResponse<UserSettings> {
    return this.save({ ...DEFAULT_USER_SETTINGS });
  }
}

// ========== BackupManager（简化版） ==========

/**
 * 数据备份管理
 */
export class BackupManager {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  /**
   * 导出所有数据
   */
  public exportAll(): BackupData {
    return {
      version: this.storage.getCurrentVersion(),
      exportedAt: new Date().toISOString(),
      data: {
        timeEntries: this.storage.get<TimeEntry[]>('time_entries') || [],
        dailyGoals: this.storage.get<Record<string, DailyGoal>>('daily_goals') || {},
        progressiveConfig: this.storage.get<ProgressiveGoal>('progressive_config'),
        matchPlans: this.storage.get<WorldCupMatch[]>('match_plans') || [],
        userSettings: this.storage.get<UserSettings>('user_settings'),
      },
    };
  }

  /**
   * 导出为 JSON 文件
   */
  public exportToFile(): void {
    const backup = this.exportAll();
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `lifebalance_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();

    URL.revokeObjectURL(url);
  }

  /**
   * 从文件导入
   */
  public async importFromFile(file: File): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const backup = JSON.parse(event.target?.result as string) as BackupData;
          const success = this.importAll(backup);
          resolve(success);
        } catch (error) {
          reject(error);
        }
      };

      reader.onerror = () => reject(reader.error);
      reader.readAsText(file);
    });
  }

  /**
   * 导入备份数据
   */
  public importAll(backup: BackupData): boolean {
    try {
      // 替换模式：完全清空后导入
      this.storage.clearAll();

      if (backup.data.timeEntries.length > 0) {
        this.storage.set('time_entries', backup.data.timeEntries);
      }
      if (Object.keys(backup.data.dailyGoals).length > 0) {
        this.storage.set('daily_goals', backup.data.dailyGoals);
      }
      if (backup.data.progressiveConfig) {
        this.storage.set('progressive_config', backup.data.progressiveConfig);
      }
      if (backup.data.matchPlans.length > 0) {
        this.storage.set('match_plans', backup.data.matchPlans);
      }
      if (backup.data.userSettings) {
        this.storage.set('user_settings', backup.data.userSettings);
      }

      // 恢复版本号（使用 localStorage.setItem 直接设置）
      localStorage.setItem('lifebalance_data_version', backup.version.toString());

      return true;
    } catch (error) {
      console.error('Failed to import backup:', error);
      return false;
    }
  }
}

// ========== 数据迁移工具 ==========

/**
 * 数据版本管理
 */
export const DATA_VERSIONS = {
  INITIAL: 0,
  V1_ADD_FITNESS_MODE: 1,
  V2_SPLIT_WORLDCUP: 2,
  V3_ADD_USER_SETTINGS: 3,
  V4_RENAME_ANALYSIS_TARGET: 4, // 将 worldcupAnalysisTarget 重命名为 worldcupAnalysisLimit
  CURRENT: 4,
} as const;

/**
 * 数据迁移器
 */
export class DataMigrator {
  private storage: Storage;

  constructor(storage: Storage) {
    this.storage = storage;
  }

  /**
   * 执行数据迁移
   */
  public async migrate(): Promise<boolean> {
    const currentVersion = this.storage.getCurrentVersion();

    if (currentVersion >= DATA_VERSIONS.CURRENT) {
      console.log('Data is up to date');
      return true;
    }

    console.log(`Migrating data from version ${currentVersion} to ${DATA_VERSIONS.CURRENT}`);

    try {
      // V3 → V4: 将 worldcupAnalysisTarget 重命名为 worldcupAnalysisLimit
      if (currentVersion < 4) {
        await this.migrateToV4();
      }

      // 更新版本号
      this.storage.setStoredDataVersion(DATA_VERSIONS.CURRENT);
      console.log('Data migration completed successfully');
      return true;
    } catch (error) {
      console.error('Data migration failed:', error);
      return false;
    }
  }

  /**
   * V3 → V4: 将 worldcupAnalysisTarget 重命名为 worldcupAnalysisLimit
   */
  private async migrateToV4(): Promise<void> {
    console.log(
      'Running migration V3 → V4: Rename worldcupAnalysisTarget to worldcupAnalysisLimit'
    );

    const goals = this.storage.get<Record<string, DailyGoal>>('daily_goals') || {};
    const goalsArray = Object.values(goals);
    let migratedCount = 0;

    const updatedGoals: Record<string, DailyGoal> = {};

    goalsArray.forEach((goal) => {
      // 类型安全的字段检查：使用类型谓词或扩展接口
      const goalRecord = goal as DailyGoal & { worldcupAnalysisTarget?: number };
      const hasOldField = goalRecord.worldcupAnalysisTarget !== undefined;
      const hasNewField = goal.worldcupAnalysisLimit !== undefined;

      // 如果存在旧的 worldcupAnalysisTarget 字段，且还没有新的 worldcupAnalysisLimit
      if (hasOldField && !hasNewField) {
        const oldValue = goalRecord.worldcupAnalysisTarget;
        const updatedGoal: DailyGoal = {
          ...goal,
          worldcupAnalysisLimit: oldValue as number,
        };
        updatedGoals[goal.date] = updatedGoal;
        migratedCount++;
      } else {
        updatedGoals[goal.date] = goal;
      }
    });

    if (migratedCount > 0) {
      this.storage.set('daily_goals', updatedGoals);
      console.log(`Migrated ${migratedCount} daily goals`);
    } else {
      console.log('No goals need migration');
    }
  }
}

/**
 * 执行数据迁移（便捷函数）
 */
export async function migrateData(): Promise<boolean> {
  const storageInstance = Storage.getInstance();
  const migrator = new DataMigrator(storageInstance);
  return migrator.migrate();
}
