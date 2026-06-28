# LifeBalance - 数据层设计文档

**文档版本**: v1.0
**最后更新**: 2026-06-25
**状态**: 待技术评审

---

## 📋 目录

1. [概述](#1-概述)
2. [TypeScript 类型定义](#2-typescript-类型定义)
3. [LocalStorage 封装](#3-localstorage-封装)
4. [数据查询函数](#4-数据查询函数)
5. [数据迁移策略](#5-数据迁移策略)
6. [使用示例](#6-使用示例)
7. [错误处理与验证](#7-错误处理与验证)
8. [性能优化建议](#8-性能优化建议)

---

## 1. 概述

### 1.1 设计目标

数据层是 LifeBalance 应用的核心基础设施，负责：
- **数据持久化**：基于 LocalStorage 的可靠数据存储
- **类型安全**：完整的 TypeScript 类型定义
- **查询优化**：高效的数据检索和聚合
- **版本兼容**：平滑的数据迁移机制
- **错误处理**：优雅的降级和恢复策略

### 1.2 技术选型

| 组件 | 技术 | 理由 |
|------|------|------|
| 存储引擎 | LocalStorage | 零部署成本，适合 MVP 阶段 |
| 类型系统 | TypeScript 5.2+ | 类型安全，开发体验好 |
| 日期处理 | date-fns 3.0 | 轻量级，函数式 API |
| 状态管理 | Zustand 4.5+ | 简单易用，与数据层解耦 |

### 1.3 数据存储结构

```typescript
// LocalStorage Keys
const STORAGE_KEYS = {
  TIME_ENTRIES: 'lifebalance_time_entries',           // 时间记录数组
  DAILY_GOALS: 'lifebalance_daily_goals',             // 每日目标对象（keyed by date）
  PROGRESSIVE_CONFIG: 'lifebalance_progressive_config', // 渐进式目标配置
  MATCH_PLANS: 'lifebalance_match_plans',             // 观赛计划数组
  USER_SETTINGS: 'lifebalance_settings',              // 用户设置
  DATA_VERSION: 'lifebalance_data_version',            // 数据版本号（用于迁移）
} as const
```

---

## 2. TypeScript 类型定义

**文件路径**: `src/types/index.ts`

### 2.1 基础类型

```typescript
/**
 * 时间记录类别
 * - job: 求职相关活动
 * - worldcup_watch: 世界杯观赛时间
 * - worldcup_analysis: 比赛分析时间（与观赛分开追踪）
 * - sleep: 睡眠时间
 * - fitness: 健身时间
 */
export type TimeCategory =
  | 'job'
  | 'worldcup_watch'
  | 'worldcup_analysis'
  | 'sleep'
  | 'fitness'

/**
 * 健身模式
 * - strength: 力量训练
 * - cardio: 有氧运动（降级模式）
 */
export type FitnessMode = 'strength' | 'cardio'

/**
 * 目标达成状态
 */
export type GoalStatus = 'not_started' | 'in_progress' | 'met' | 'missed'
```

### 2.2 TimeEntry（时间记录）

```typescript
/**
 * 时间记录实体
 *
 * 关键字段说明：
 * - category: 区分 worldcup_watch 和 worldcup_analysis，两者独立计算
 * - fitnessMode: 记录健身模式，用于降级策略判断
 * - startTime/endTime: ISO 8601 格式，包含时区信息
 * - duration: 单位：分钟，由前端计算保证一致性
 *
 * 示例：
 * - 观赛记录：{ category: 'worldcup_watch', startTime: '2026-06-25T21:00:00+08:00', ... }
 * - 分析记录：{ category: 'worldcup_analysis', startTime: '2026-06-25T23:30:00+08:00', ... }
 */
export interface TimeEntry {
  /** 唯一标识符（UUID v4） */
  id: string

  /** 时间类别 */
  category: TimeCategory

  /** 开始时间（ISO 8601） */
  startTime: string

  /** 结束时间（ISO 8601） */
  endTime: string

  /** 持续时间（分钟） */
  duration: number

  /** 备注（可选） */
  note?: string

  /** 健身模式（仅 category='fitness' 时有效） */
  fitnessMode?: FitnessMode

  /** 创建时间（ISO 8601） */
  createdAt: string

  /** 更新时间（ISO 8601） */
  updatedAt: string
}
```

### 2.3 DailyGoal（每日目标）

```typescript
/**
 * 每日目标实体
 *
 * 关键设计：
 * - 使用自然日（YYYY-MM-DD）作为主键
 * - actual 字段记录实际完成时长
 * - isGoalMet 记录各维度达标状态
 * - fitnessMode 记录当日健身模式（降级时使用）
 *
 * 睡眠统计规则：
 * - 按自然日统计，但凌晨时段（0:00-6:00）的睡眠计入前一天
 * - 例如：06-25 01:00 入睡 → 计入 06-24 的睡眠时长
 */
export interface DailyGoal {
  /** 日期（YYYY-MM-DD，自然日） */
  date: string

  // ========== 目标值 ==========
  /** 求职目标时长（分钟） */
  jobTarget: number
  /** 睡眠目标时长（分钟） */
  sleepTarget: number
  /** 健身目标次数（次） */
  fitnessTarget: number
  /** 世界杯分析时间上限（分钟，可选） */
  worldcupAnalysisTarget?: number

  // ========== 实际完成值 ==========
  /** 实际求职时长（分钟） */
  actualJob: number
  /** 实际睡眠时长（分钟） */
  actualSleep: number
  /** 实际健身次数（次） */
  actualFitness: number
  /** 实际观赛时长（分钟） */
  actualWorldcupWatch: number
  /** 实际分析时长（分钟） */
  actualWorldcupAnalysis: number

  // ========== 状态标记 ==========
  /** 目标达成状态 */
  isGoalMet: {
    job: boolean
    sleep: boolean
    fitness: boolean
  }

  /** 当日健身模式（可选，用于降级策略） */
  fitnessMode?: FitnessMode

  /** 是否触发了降级规则 */
  isDegraded?: boolean

  /** 创建时间 */
  createdAt: string

  /** 更新时间 */
  updatedAt: string
}
```

### 2.4 ProgressiveGoal（渐进式目标配置）⏸️ Sprint 2 实现

**状态**：Sprint 1 未实现，计划 Sprint 2 实现

```typescript
/**
 * 渐进式目标配置
 *
 * 设计说明：
 * - startDate 后每周自动调整目标值
 * - 调整规则基于 consecutiveDaysMet 字段
 * - 用户可手动覆盖自动调整
 *
 * 示例流程：
 * 1. Week 1 (06-25 ~ 07-01): jobTarget = 120分钟
 * 2. 连续3天达标 → Week 2 (07-02 ~ 07-08): jobTarget = 150分钟
 * 3. 连续2天未达标 → Week 3 (07-09 ~ 07-15): jobTarget = 120分钟（回退）
 */
export interface ProgressiveGoal {
  /** 配置 ID（固定为 'job_target'） */
  id: string

  /** 起始日期（YYYY-MM-DD） */
  startDate: string

  /** 当前求职目标时长（分钟） */
  currentJobTarget: number

  /** 初始目标时长（分钟，用于计算进度） */
  initialJobTarget: number

  /** 最终目标时长（分钟） */
  targetJobTarget: number

  /** 每次递增的分钟数 */
  incrementStep: number

  /** 递增间隔（周数） */
  incrementInterval: number

  /** 调整规则 */
  adjustmentRule: {
    /** 连续达标天数触发递增 */
    consecutiveDaysToIncrease: number
    /** 连续未达标天数触发递减 */
    consecutiveDaysToDecrease: number
    /** 最低目标（分钟） */
    minTarget: number
    /** 最高目标（分钟） */
    maxTarget: number
  }

  /** 当前连续达标天数 */
  currentConsecutiveMet: number

  /** 当前连续未达标天数 */
  currentConsecutiveMissed: number

  /** 最后调整日期（YYYY-MM-DD） */
  lastAdjustmentDate?: string

  /** 创建时间 */
  createdAt: string

  /** 更新时间 */
  updatedAt: string
}

/**
 * 默认渐进式目标配置
 *
 * Week 1: 2小时
 * Week 2: 2.5小时
 * Week 3: 3小时
 * ...
 * 最终目标: 5小时
 */
export const DEFAULT_PROGRESSIVE_GOAL: ProgressiveGoal = {
  id: 'job_target',
  startDate: new Date().toISOString().split('T')[0],
  currentJobTarget: 120, // 2小时
  initialJobTarget: 120,
  targetJobTarget: 300, // 5小时
  incrementStep: 30, // 每次+30分钟
  incrementInterval: 1, // 每周调整
  adjustmentRule: {
    consecutiveDaysToIncrease: 3,
    consecutiveDaysToDecrease: 2,
    minTarget: 120,
    maxTarget: 300,
  },
  currentConsecutiveMet: 0,
  currentConsecutiveMissed: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}
```

---

### 2.5 WorldCupMatch（世界杯比赛）⏸️ Sprint 2 实现

**状态**：Sprint 1 未实现，计划 Sprint 2 实现

### 2.5 WorldCupMatch（世界杯比赛）

```typescript
/**
 * 世界杯比赛实体
 *
 * 设计说明：
 * - 与时间记录解耦，作为独立的参考数据
 * - isWatched 标记用户是否计划观看
 * - watchDuration/analysisDuration 与 TimeEntry 关联
 */
export interface WorldCupMatch {
  /** 比赛唯一标识 */
  id: string

  /** 球队 A */
  teamA: string

  /** 球队 B */
  teamB: string

  /** 比赛时间（ISO 8601） */
  matchTime: string

  /** 是否计划观看 */
  isWatched: boolean

  /** 实际观赛时长（分钟，可选） */
  watchDuration?: number

  /** 这场比赛的分析时长（分钟，可选） */
  analysisDuration?: number

  /** 比赛阶段（group/round16/quarter/semi/final） */
  stage?: 'group' | 'round16' | 'quarter' | 'semi' | 'final'

  /** 创建时间 */
  createdAt: string

  /** 更新时间 */
  updatedAt: string
}

/**
 * 简单的比赛计划（用于快速添加）
 */
export interface MatchPlan {
  /** 比赛 ID */
  matchId: string

  /** 计划观赛时长（分钟，默认 90） */
  plannedDuration: number

  /** 是否需要提醒（比赛前 15 分钟） */
  needReminder: boolean

  /** 是否已完成观赛 */
  isCompleted: boolean
}
```

### 2.6 UserSettings（用户设置）

```typescript
/**
 * 用户设置
 */
export interface UserSettings {
  /** 设置 ID（固定为 'user_settings'） */
  id: string

  // ========== 目标设置 ==========
  /** 睡眠目标时长（分钟，默认 300 = 5小时） */
  sleepTarget: number

  /** 健身目标次数（次/周，默认 5） */
  fitnessTargetPerWeek: number

  /** 世界杯分析时间上限（分钟/天，默认 60） */
  worldcupAnalysisDailyLimit: number

  // ========== 提醒设置 ==========
  /** 是否启用提醒 */
  remindersEnabled: boolean

  /** 目标未完成提醒时间（HH:mm，默认 '21:00'） */
  reminderTime: string

  /** 睡眠提醒时间（HH:mm，默认 '01:00'） */
  sleepReminderTime: string

  // ========== 主题设置 ==========
  /** 主题模式（light/dark/system） */
  themeMode: 'light' | 'dark' | 'system'

  /** 创建时间 */
  createdAt: string

  /** 更新时间 */
  updatedAt: string
}

/**
 * 默认用户设置
 */
export const DEFAULT_USER_SETTINGS: UserSettings = {
  id: 'user_settings',
  sleepTarget: 300, // 5小时
  fitnessTargetPerWeek: 5,
  worldcupAnalysisDailyLimit: 60,
  remindersEnabled: true,
  reminderTime: '21:00',
  sleepReminderTime: '01:00',
  themeMode: 'system',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}
```

### 2.7 响应类型

```typescript
/**
 * 通用 API 响应包装
 */
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

/**
 * 每日统计数据
 */
export interface DailyStats {
  date: string
  totalEntries: number
  totalDuration: number
  breakdown: {
    [category in TimeCategory]: number
  }
  goalsMet: {
    job: boolean
    sleep: boolean
    fitness: boolean
  }
}

/**
 * 每周统计数据
 */
export interface WeeklyStats {
  startDate: string
  endDate: string
  dailyStats: DailyStats[]
  totals: {
    job: number
    sleep: number
    fitness: number
    worldcupWatch: number
    worldcupAnalysis: number
  }
  fitnessCompletionRate: number // 0-1
  jobGoalMetDays: number
  sleepGoalMetDays: number
}
```

---

## 3. LocalStorage 封装

**文件路径**: `src/lib/storage.ts`

### 3.1 核心封装

```typescript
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
  private static instance: Storage
  private readonly prefix = 'lifebalance_'
  private dataVersion: number

  private constructor() {
    this.dataVersion = this.getStoredDataVersion()
  }

  /**
   * 单例模式获取实例
   */
  public static getInstance(): Storage {
    if (!Storage.instance) {
      Storage.instance = new Storage()
    }
    return Storage.instance
  }

  /**
   * 获取存储的数据版本号
   */
  private getStoredDataVersion(): number {
    try {
      const version = localStorage.getItem(`${this.prefix}data_version`)
      return version ? parseInt(version, 10) : 0
    } catch {
      return 0
    }
  }

  /**
   * 更新存储的数据版本号
   */
  private setStoredDataVersion(version: number): void {
    try {
      localStorage.setItem(`${this.prefix}data_version`, version.toString())
    } catch (error) {
      console.error('Failed to update data version:', error)
    }
  }

  /**
   * 获取当前数据版本
   */
  public getCurrentVersion(): number {
    return this.dataVersion
  }

  /**
   * 通用读取方法
   *
   * @param key - 存储键（不含前缀）
   * @returns 解析后的数据，失败返回 null
   *
   * @example
   * const entries = storage.get<TimeEntry[]>('time_entries')
   */
  public get<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(`${this.prefix}${key}`)
      if (!item) return null

      const parsed = JSON.parse(item)

      // 数据验证（可选，根据 schema 进行严格验证）
      if (this.validateData<T>(key, parsed)) {
        return parsed as T
      }

      console.warn(`Data validation failed for key: ${key}`)
      return null
    } catch (error) {
      console.error(`Failed to read from localStorage [${key}]:`, error)
      return null
    }
  }

  /**
   * 通用写入方法
   *
   * @param key - 存储键（不含前缀）
   * @param value - 要写入的数据
   * @returns 是否写入成功
   *
   * @example
   * storage.set('time_entries', entries)
   */
  public set<T>(key: string, value: T): boolean {
    try {
      const serialized = JSON.stringify(value)
      localStorage.setItem(`${this.prefix}${key}`, serialized)
      return true
    } catch (error) {
      console.error(`Failed to write to localStorage [${key}]:`, error)
      return false
    }
  }

  /**
   * 删除指定键的数据
   *
   * @param key - 存储键（不含前缀）
   */
  public remove(key: string): void {
    try {
      localStorage.removeItem(`${this.prefix}${key}`)
    } catch (error) {
      console.error(`Failed to remove from localStorage [${key}]:`, error)
    }
  }

  /**
   * 清空所有 LifeBalance 数据
   */
  public clearAll(): void {
    try {
      const keys = Object.keys(localStorage)
      keys.forEach(key => {
        if (key.startsWith(this.prefix)) {
          localStorage.removeItem(key)
        }
      })
      this.dataVersion = 0
    } catch (error) {
      console.error('Failed to clear localStorage:', error)
    }
  }

  /**
   * 数据验证（基础实现，可扩展）
   *
   * @param key - 存储键
   * @param data - 待验证数据
   * @returns 是否通过验证
   */
  private validateData<T>(key: string, data: unknown): boolean {
    // 基础检查：不能是 null 或 undefined
    if (data === null || data === undefined) {
      return false
    }

    // 特定键的结构验证
    switch (key) {
      case 'time_entries':
        return Array.isArray(data) && data.every(this.isValidTimeEntry)
      case 'daily_goals':
        return typeof data === 'object' && Object.values(data).every(this.isValidDailyGoal)
      case 'progressive_config':
        return this.isValidProgressiveGoal(data)
      case 'match_plans':
        return Array.isArray(data) && data.every(this.isValidWorldCupMatch)
      case 'user_settings':
        return this.isValidUserSettings(data)
      default:
        return true // 未知键跳过验证
    }
  }

  /**
   * TimeEntry 验证
   */
  private isValidTimeEntry(entry: unknown): boolean {
    if (typeof entry !== 'object' || entry === null) return false
    const e = entry as Record<string, unknown>
    return (
      typeof e.id === 'string' &&
      ['job', 'worldcup_watch', 'worldcup_analysis', 'sleep', 'fitness'].includes(e.category as string) &&
      typeof e.startTime === 'string' &&
      typeof e.endTime === 'string' &&
      typeof e.duration === 'number' &&
      e.duration >= 0 &&
      typeof e.createdAt === 'string'
    )
  }

  /**
   * DailyGoal 验证
   */
  private isValidDailyGoal(goal: unknown): boolean {
    if (typeof goal !== 'object' || goal === null) return false
    const g = goal as Record<string, unknown>
    return (
      typeof g.date === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(g.date) &&
      typeof g.jobTarget === 'number' &&
      typeof g.sleepTarget === 'number' &&
      typeof g.fitnessTarget === 'number'
    )
  }

  /**
   * ProgressiveGoal 验证
   */
  private isValidProgressiveGoal(config: unknown): boolean {
    if (typeof config !== 'object' || config === null) return false
    const c = config as Record<string, unknown>
    return (
      typeof c.id === 'string' &&
      typeof c.currentJobTarget === 'number' &&
      typeof c.adjustmentRule === 'object'
    )
  }

  /**
   * WorldCupMatch 验证
   */
  private isValidWorldCupMatch(match: unknown): boolean {
    if (typeof match !== 'object' || match === null) return false
    const m = match as Record<string, unknown>
    return (
      typeof m.id === 'string' &&
      typeof m.teamA === 'string' &&
      typeof m.teamB === 'string' &&
      typeof m.matchTime === 'string'
    )
  }

  /**
   * UserSettings 验证
   */
  private isValidUserSettings(settings: unknown): boolean {
    if (typeof settings !== 'object' || settings === null) return false
    const s = settings as Record<string, unknown>
    return (
      typeof s.id === 'string' &&
      typeof s.sleepTarget === 'number' &&
      typeof s.fitnessTargetPerWeek === 'number'
    )
  }
}

/**
 * 全局 Storage 实例
 */
export const storage = Storage.getInstance()
```

### 3.2 专用存储函数

```typescript
/**
 * 时间记录专用操作
 */
export class TimeEntryStorage {
  /**
   * 获取所有时间记录
   */
  static getAll(): TimeEntry[] {
    return storage.get<TimeEntry[]>('time_entries') || []
  }

  /**
   * 根据 ID 获取时间记录
   */
  static getById(id: string): TimeEntry | null {
    const entries = this.getAll()
    return entries.find(e => e.id === id) || null
  }

  /**
   * 添加时间记录
   *
   * @param entry - 时间记录（不含 id, createdAt, updatedAt）
   * @returns 完整的时间记录
   */
  static add(entry: Omit<TimeEntry, 'id' | 'createdAt' | 'updatedAt'>): ApiResponse<TimeEntry> {
    try {
      const entries = this.getAll()
      const newEntry: TimeEntry = {
        ...entry,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      entries.push(newEntry)
      const success = storage.set('time_entries', entries)

      return success
        ? { success: true, data: newEntry }
        : { success: false, error: 'Failed to save entry' }
    } catch (error) {
      return { success: false, error: String(error) }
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
      const entries = this.getAll()
      const index = entries.findIndex(e => e.id === id)

      if (index === -1) {
        return { success: false, error: 'Entry not found' }
      }

      entries[index] = {
        ...entries[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      }

      const success = storage.set('time_entries', entries)
      return success
        ? { success: true, data: entries[index] }
        : { success: false, error: 'Failed to update entry' }
    } catch (error) {
      return { success: false, error: String(error) }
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
      const entries = this.getAll()
      const filtered = entries.filter(e => e.id !== id)
      const success = storage.set('time_entries', filtered)

      return { success, data: success }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  /**
   * 生成唯一 ID
   */
  private static generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}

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
    const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}
    return goals[date] || null
  }

  /**
   * 获取日期范围内的目标
   *
   * @param startDate - 开始日期（YYYY-MM-DD）
   * @param endDate - 结束日期（YYYY-MM-DD）
   */
  static getByDateRange(startDate: string, endDate: string): DailyGoal[] {
    const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}
    const result: DailyGoal[] = []

    const current = new Date(startDate)
    const end = new Date(endDate)

    while (current <= end) {
      const dateStr = current.toISOString().split('T')[0]
      if (goals[dateStr]) {
        result.push(goals[dateStr])
      }
      current.setDate(current.getDate() + 1)
    }

    return result
  }

  /**
   * 保存或更新每日目标
   *
   * @param goal - 目标数据
   * @returns 是否保存成功
   */
  static save(goal: DailyGoal): ApiResponse<DailyGoal> {
    try {
      const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}
      goals[goal.date] = goal
      const success = storage.set('daily_goals', goals)

      return success
        ? { success: true, data: goal }
        : { success: false, error: 'Failed to save goal' }
    } catch (error) {
      return { success: false, error: String(error) }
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
      const existingGoals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}

      goals.forEach(goal => {
        existingGoals[goal.date] = goal
      })

      const success = storage.set('daily_goals', existingGoals)
      return { success, data: success }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  /**
   * 删除指定日期的目标
   *
   * @param date - 日期（YYYY-MM-DD）
   */
  static delete(date: string): ApiResponse<boolean> {
    try {
      const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}
      delete goals[date]
      const success = storage.set('daily_goals', goals)

      return { success, data: success }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }
}

/**
 * 渐进式目标配置专用操作
 */
export class ProgressiveGoalStorage {
  /**
   * 获取渐进式目标配置
   */
  static get(): ProgressiveGoal | null {
    return storage.get<ProgressiveGoal>('progressive_config')
  }

  /**
   * 保存配置
   */
  static save(config: ProgressiveGoal): ApiResponse<ProgressiveGoal> {
    const success = storage.set('progressive_config', config)
    return success
      ? { success: true, data: config }
      : { success: false, error: 'Failed to save progressive config' }
  }

  /**
   * 重置为默认配置
   */
  static reset(): ApiResponse<ProgressiveGoal> {
    return this.save(DEFAULT_PROGRESSIVE_GOAL)
  }
}

/**
 * 世界杯比赛专用操作
 */
export class WorldCupMatchStorage {
  /**
   * 获取所有比赛
   */
  static getAll(): WorldCupMatch[] {
    return storage.get<WorldCupMatch[]>('match_plans') || []
  }

  /**
   * 添加比赛
   */
  static add(match: Omit<WorldCupMatch, 'id' | 'createdAt' | 'updatedAt'>): ApiResponse<WorldCupMatch> {
    try {
      const matches = this.getAll()
      const newMatch: WorldCupMatch = {
        ...match,
        id: this.generateId(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      matches.push(newMatch)
      const success = storage.set('match_plans', matches)

      return success
        ? { success: true, data: newMatch }
        : { success: false, error: 'Failed to save match' }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  /**
   * 批量导入比赛
   */
  static bulkImport(matches: WorldCupMatch[]): ApiResponse<boolean> {
    try {
      const success = storage.set('match_plans', matches)
      return { success, data: success }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  private static generateId(): string {
    return `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }
}

/**
 * 用户设置专用操作
 */
export class UserSettingsStorage {
  /**
   * 获取用户设置
   */
  static get(): UserSettings {
    return storage.get<UserSettings>('user_settings') || DEFAULT_USER_SETTINGS
  }

  /**
   * 保存设置
   */
  static save(settings: Partial<UserSettings>): ApiResponse<UserSettings> {
    try {
      const current = this.get()
      const updated = {
        ...current,
        ...settings,
        updatedAt: new Date().toISOString(),
      }

      const success = storage.set('user_settings', updated)
      return success
        ? { success: true, data: updated }
        : { success: false, error: 'Failed to save settings' }
    } catch (error) {
      return { success: false, error: String(error) }
    }
  }

  /**
   * 重置为默认设置
   */
  static reset(): ApiResponse<UserSettings> {
    return this.save(DEFAULT_USER_SETTINGS)
  }
}
```

---

## 4. 数据查询函数

**文件路径**: `src/lib/queries.ts`

### 4.1 时间记录查询

```typescript
import { TimeEntry, TimeCategory, DailyStats, WeeklyStats, DailyGoal } from '../types'
import { TimeEntryStorage } from './storage'
import { DailyGoalStorage } from './storage'
import { format, startOfDay, endOfDay, parseISO, differenceInMinutes } from 'date-fns'

/**
 * 获取今日时间记录
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 今日时间记录数组
 *
 * @example
 * const todayEntries = getTodayEntries()
 * // [{ id: '1', category: 'job', startTime: '2026-06-25T09:00:00+08:00', ... }]
 */
export function getTodayEntries(date?: string): TimeEntry[] {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd')
  const entries = TimeEntryStorage.getAll()

  return entries.filter(entry => {
    const entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd')
    return entryDate === targetDate
  })
}

/**
 * 获取本周时间记录
 *
 * @param referenceDate - 参考日期（默认为今天）
 * @param weekStartsOnMonday - 是否以周一为起始日（默认 true）
 * @returns 本周时间记录数组
 *
 * @example
 * const weekEntries = getWeekEntries()
 */
export function getWeekEntries(referenceDate?: Date, weekStartsOnMonday: boolean = true): TimeEntry[] {
  const refDate = referenceDate || new Date()
  const entries = TimeEntryStorage.getAll()

  // 计算本周的起始和结束日期
  const start = weekStartsOnMonday
    ? new Date(refDate.setDate(refDate.getDate() - refDate.getDay() + 1))
    : new Date(refDate.setDate(refDate.getDate() - refDate.getDay()))

  const end = new Date(start)
  end.setDate(end.getDate() + 6)

  const startStr = format(start, 'yyyy-MM-dd')
  const endStr = format(end, 'yyyy-MM-dd')

  return entries.filter(entry => {
    const entryDate = format(parseISO(entry.startTime), 'yyyy-MM-dd')
    return entryDate >= startStr && entryDate <= endStr
  })
}

/**
 * 获取指定日期范围的时间记录
 *
 * @param startDate - 开始日期（YYYY-MM-DD）
 * @param endDate - 结束日期（YYYY-MM-DD）
 * @returns 时间记录数组
 *
 * @example
 * const entries = getEntriesByDateRange('2026-06-01', '2026-06-30')
 */
export function getEntriesByDateRange(startDate: string, endDate: string): TimeEntry[] {
  const entries = TimeEntryStorage.getAll()
  const start = parseISO(startDate)
  const end = endOfDay(parseISO(endDate))

  return entries.filter(entry => {
    const entryStart = parseISO(entry.startTime)
    return entryStart >= start && entryStart <= end
  })
}

/**
 * 根据类别筛选时间记录
 *
 * @param category - 时间类别
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 筛选后的记录
 */
export function getEntriesByCategory(category: TimeCategory, date?: string): TimeEntry[] {
  const entries = getTodayEntries(date)
  return entries.filter(entry => entry.category === category)
}
```

### 4.2 数据聚合统计

```typescript
/**
 * 计算每日统计数据
 *
 * @param date - 日期（YYYY-MM-DD），默认今天
 * @returns 每日统计数据
 *
 * @example
 * const stats = calculateDailyStats()
 * // {
 * //   date: '2026-06-25',
 * //   totalEntries: 8,
 * //   totalDuration: 840, // 分钟
 * //   breakdown: { job: 180, sleep: 300, fitness: 60, worldcup_watch: 240, worldcup_analysis: 60 },
 * //   goalsMet: { job: true, sleep: true, fitness: false }
 * // }
 */
export function calculateDailyStats(date?: string): DailyStats {
  const targetDate = date || format(new Date(), 'yyyy-MM-dd')
  const entries = getTodayEntries(targetDate)
  const goal = DailyGoalStorage.getByDate(targetDate)

  // 按类别统计时长
  const breakdown: DailyStats['breakdown'] = {
    job: 0,
    sleep: 0,
    fitness: 0,
    worldcup_watch: 0,
    worldcup_analysis: 0,
  }

  entries.forEach(entry => {
    breakdown[entry.category] += entry.duration
  })

  // 健身次数统计
  const fitnessEntries = entries.filter(e => e.category === 'fitness')
  const fitnessCount = fitnessEntries.length

  return {
    date: targetDate,
    totalEntries: entries.length,
    totalDuration: Object.values(breakdown).reduce((sum, val) => sum + val, 0),
    breakdown,
    goalsMet: goal?.isGoalMet || {
      job: false,
      sleep: false,
      fitness: false,
    },
  }
}

/**
 * 计算每周统计数据
 *
 * @param referenceDate - 参考日期（默认今天）
 * @param weekStartsOnMonday - 是否以周一为起始日
 * @returns 每周统计数据
 *
 * @example
 * const weekStats = calculateWeeklyStats()
 */
export function calculateWeeklyStats(
  referenceDate?: Date,
  weekStartsOnMonday: boolean = true
): WeeklyStats {
  const refDate = referenceDate || new Date()
  const entries = getWeekEntries(refDate, weekStartsOnMonday)

  // 计算本周的起始和结束日期
  const start = weekStartsOnMonday
    ? new Date(refDate.setDate(refDate.getDate() - refDate.getDay() + 1))
    : new Date(refDate.setDate(refDate.getDate() - refDate.getDay()))
  start.setHours(0, 0, 0, 0)

  const end = new Date(start)
  end.setDate(end.getDate() + 6)
  end.setHours(23, 59, 59, 999)

  const startStr = format(start, 'yyyy-MM-dd')
  const endStr = format(end, 'yyyy-MM-dd')

  // 按日期分组统计
  const dailyStats: DailyStats[] = []
  let totals = {
    job: 0,
    sleep: 0,
    fitness: 0,
    worldcupWatch: 0,
    worldcupAnalysis: 0,
  }

  let jobGoalMetDays = 0
  let sleepGoalMetDays = 0

  const current = new Date(start)
  while (current <= end) {
    const dateStr = format(current, 'yyyy-MM-dd')
    const dayEntries = entries.filter(e => format(parseISO(e.startTime), 'yyyy-MM-dd') === dateStr)
    const dayGoal = DailyGoalStorage.getByDate(dateStr)

    const dayStats: DailyStats = {
      date: dateStr,
      totalEntries: dayEntries.length,
      totalDuration: dayEntries.reduce((sum, e) => sum + e.duration, 0),
      breakdown: {
        job: 0,
        sleep: 0,
        fitness: 0,
        worldcup_watch: 0,
        worldcup_analysis: 0,
      },
      goalsMet: { job: false, sleep: false, fitness: false },
    }

    dayEntries.forEach(e => {
      dayStats.breakdown[e.category] += e.duration
      totals.job += e.category === 'job' ? e.duration : 0
      totals.sleep += e.category === 'sleep' ? e.duration : 0
      totals.fitness += e.category === 'fitness' ? e.duration : 0
      totals.worldcupWatch += e.category === 'worldcup_watch' ? e.duration : 0
      totals.worldcupAnalysis += e.category === 'worldcup_analysis' ? e.duration : 0
    })

    if (dayGoal) {
      dayStats.goalsMet = dayGoal.isGoalMet
      if (dayGoal.isGoalMet.job) jobGoalMetDays++
      if (dayGoal.isGoalMet.sleep) sleepGoalMetDays++
    }

    dailyStats.push(dayStats)
    current.setDate(current.getDate() + 1)
  }

  // 计算健身完成率
  const fitnessDaysWithGoal = dailyStats.filter(d => {
    const goal = DailyGoalStorage.getByDate(d.date)
    return goal && goal.fitnessTarget > 0
  })
  const fitnessCompletedDays = fitnessDaysWithGoal.filter(d => d.goalsMet.fitness).length
  const fitnessCompletionRate = fitnessDaysWithGoal.length > 0
    ? fitnessCompletedDays / fitnessDaysWithGoal.length
    : 0

  return {
    startDate: startStr,
    endDate: endStr,
    dailyStats,
    totals,
    fitnessCompletionRate,
    jobGoalMetDays,
    sleepGoalMetDays,
  }
}

/**
 * 计算某类别的时间趋势（用于图表）
 *
 * @param category - 时间类别
 * @param days - 天数（默认 7）
 * @returns 数组，每个元素包含 date 和 duration
 *
 * @example
 * const trend = calculateCategoryTrend('job', 7)
 * // [
 * //   { date: '2026-06-19', duration: 120 },
 * //   { date: '2026-06-20', duration: 150 },
 * //   ...
 * // ]
 */
export function calculateCategoryTrend(
  category: TimeCategory,
  days: number = 7
): Array<{ date: string; duration: number }> {
  const result: Array<{ date: string; duration: number }> = []
  const today = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(today)
    date.setDate(date.getDate() - i)
    const dateStr = format(date, 'yyyy-MM-dd')

    const dayEntries = getEntriesByCategory(category, dateStr)
    const duration = dayEntries.reduce((sum, e) => sum + e.duration, 0)

    result.push({ date: dateStr, duration })
  }

  return result
}
```

### 4.3 睡眠归属计算

```typescript
/**
 * 睡眠时间归属规则：
 * - 凌晨 0:00-6:00 的睡眠计入前一天
 * - 例如：06-25 01:00 入睡，睡眠时长 5小时 → 计入 06-24
 */

/**
 * 根据入睡时间确定睡眠归属日期
 *
 * @param sleepStartTime - 入睡时间（ISO 8601）
 * @returns 归属日期（YYYY-MM-DD）
 *
 * @example
 * const归属日期 = getSleepDate('2026-06-25T01:00:00+08:00')
 * // 返回 '2026-06-24'
 */
export function getSleepDate(sleepStartTime: string): string {
  const date = parseISO(sleepStartTime)
  const hour = date.getHours()

  // 凌晨 0-5 点，归属于前一天
  if (hour < 6) {
    date.setDate(date.getDate() - 1)
  }

  return format(date, 'yyyy-MM-dd')
}

/**
 * 将睡眠记录分配到正确的日期
 *
 * @param sleepEntry - 睡眠记录
 * @returns 归属日期
 */
export function assignSleepEntry(sleepEntry: TimeEntry): string {
  return getSleepDate(sleepEntry.startTime)
}
```

### 4.4 健身模式降级判断

```typescript
import { FitnessMode, DailyGoal } from '../types'

/**
 * 根据昨日睡眠判断今日健身模式
 *
 * @param yesterdaySleep - 昨日睡眠时长（分钟）
 * @returns 推荐的健身模式
 *
 * @example
 * const mode = getFitnessModeBySleep(240) // 4小时睡眠
 * // 返回 'cardio'（降级为有氧模式）
 *
 * const mode = getFitnessModeBySleep(360) // 6小时睡眠
 * // 返回 'strength'（正常力量训练）
 */
export function getFitnessModeBySleep(yesterdaySleep: number): FitnessMode {
  const SLEEP_DEGRADATION_THRESHOLD = 270 // 4.5小时（270分钟）
  return yesterdaySleep < SLEEP_DEGRADATION_THRESHOLD ? 'cardio' : 'strength'
}

/**
 * 检查今日是否需要降级
 *
 * @param todayGoal - 今日目标
 * @returns 是否降级
 */
export function shouldDegradeFitness(todayGoal: DailyGoal): boolean {
  // 如果昨天睡眠不足 4.5 小时，且今日健身尚未标记降级
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = format(yesterday, 'yyyy-MM-dd')

  const yesterdayGoal = DailyGoalStorage.getByDate(yesterdayStr)
  if (!yesterdayGoal) return false

  const sleepDegraded = yesterdayGoal.actualSleep < 270 // 4.5小时
  const notYetMarked = !todayGoal.isDegraded

  return sleepDegraded && notYetMarked
}
```

---

## 5. 数据迁移策略

### 5.1 版本管理

```typescript
/**
 * 数据版本号定义
 */
export const DATA_VERSIONS = {
  INITIAL: 0,      // 初始版本
  V1_ADD_FITNESS_MODE: 1,   // 添加健身模式字段
  V2_SPLIT_WORLDCUP: 2,     // 拆分世界杯为 watch + analysis
  V3_ADD_USER_SETTINGS: 3,  // 添加用户设置
  CURRENT: 3,                // 当前版本
} as const

/**
 * 数据迁移器
 */
export class DataMigrator {
  private storage: Storage

  constructor(storage: Storage) {
    this.storage = storage
  }

  /**
   * 执行数据迁移
   * 从当前版本迁移到最新版本
   */
  public async migrate(): Promise<boolean> {
    const currentVersion = this.storage.getCurrentVersion()

    if (currentVersion >= DATA_VERSIONS.CURRENT) {
      console.log('Data is up to date')
      return true
    }

    console.log(`Migrating data from version ${currentVersion} to ${DATA_VERSIONS.CURRENT}`)

    try {
      // 按顺序执行迁移
      if (currentVersion < 1) {
        await this.migrateToV1()
      }

      if (currentVersion < 2) {
        await this.migrateToV2()
      }

      if (currentVersion < 3) {
        await this.migrateToV3()
      }

      // 更新版本号
      this.storage.setStoredDataVersion(DATA_VERSIONS.CURRENT)
      console.log('Data migration completed successfully')
      return true
    } catch (error) {
      console.error('Data migration failed:', error)
      return false
    }
  }

  /**
   * V0 → V1: 添加健身模式字段
   */
  private async migrateToV1(): Promise<void> {
    console.log('Running migration V0 → V1: Add fitness mode field')

    const entries = this.storage.get<TimeEntry[]>('time_entries') || []

    // 为所有健身记录添加默认健身模式
    const updatedEntries = entries.map(entry => {
      if (entry.category === 'fitness' && !entry.fitnessMode) {
        return {
          ...entry,
          fitnessMode: 'strength' as const, // 默认力量训练
        }
      }
      return entry
    })

    this.storage.set('time_entries', updatedEntries)
    console.log(`Migrated ${entries.length} entries`)
  }

  /**
   * V1 → V2: 拆分世界杯类别
   *
   * 旧数据结构：
   * - category: 'worldcup'（单一类别）
   *
   * 新数据结构：
   * - category: 'worldcup_watch' | 'worldcup_analysis'
   */
  private async migrateToV2(): Promise<void> {
    console.log('Running migration V1 → V2: Split worldcup category')

    const entries = this.storage.get<TimeEntry[]>('time_entries') || []

    // 检查是否存在旧数据
    const hasOldWorldcup = entries.some(e => e.category === 'worldcup')

    if (!hasOldWorldcup) {
      console.log('No old worldcup entries found, skipping')
      return
    }

    // 迁移策略：将所有 worldcup 记录标记为 watch
    const updatedEntries = entries.map(entry => {
      if (entry.category === 'worldcup') {
        return {
          ...entry,
          category: 'worldcup_watch' as const,
        }
      }
      return entry
    })

    this.storage.set('time_entries', updatedEntries)
    console.log(`Migrated ${updatedEntries.length} entries`)
  }

  /**
   * V2 → V3: 添加用户设置
   */
  private async migrateToV3(): Promise<void> {
    console.log('Running migration V2 → V3: Add user settings')

    // 检查是否已存在用户设置
    const existingSettings = this.storage.get<UserSettings>('user_settings')

    if (!existingSettings) {
      // 创建默认设置
      this.storage.set('user_settings', DEFAULT_USER_SETTINGS)
      console.log('Created default user settings')
    }
  }
}
```

### 5.2 备份与恢复

```typescript
/**
 * 数据备份管理
 */
export class BackupManager {
  private storage: Storage

  constructor(storage: Storage) {
    this.storage = storage
  }

  /**
   * 导出所有数据
   *
   * @returns 完整的备份数据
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
    }
  }

  /**
   * 导入备份数据
   *
   * @param backup - 备份数据
   * @param mergeMode - 合并模式：'replace'（替换）/ 'merge'（合并）
   * @returns 是否导入成功
   */
  public importAll(backup: BackupData, mergeMode: 'replace' | 'merge' = 'replace'): boolean {
    try {
      if (mergeMode === 'replace') {
        // 替换模式：完全清空后导入
        this.storage.clearAll()

        if (backup.data.timeEntries.length > 0) {
          this.storage.set('time_entries', backup.data.timeEntries)
        }
        if (Object.keys(backup.data.dailyGoals).length > 0) {
          this.storage.set('daily_goals', backup.data.dailyGoals)
        }
        if (backup.data.progressiveConfig) {
          this.storage.set('progressive_config', backup.data.progressiveConfig)
        }
        if (backup.data.matchPlans.length > 0) {
          this.storage.set('match_plans', backup.data.matchPlans)
        }
        if (backup.data.userSettings) {
          this.storage.set('user_settings', backup.data.userSettings)
        }

        // 恢复版本号
        this.storage.setStoredDataVersion(backup.version)
      } else {
        // 合并模式：（待实现）
        throw new Error('Merge mode not implemented yet')
      }

      return true
    } catch (error) {
      console.error('Failed to import backup:', error)
      return false
    }
  }

  /**
   * 导出为 JSON 文件
   */
  public exportToFile(): void {
    const backup = this.exportAll()
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)

    const a = document.createElement('a')
    a.href = url
    a.download = `lifebalance_backup_${format(new Date(), 'yyyy-MM-dd_HHmmss')}.json`
    a.click()

    URL.revokeObjectURL(url)
  }

  /**
   * 从文件导入
   */
  public async importFromFile(file: File): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.onload = (event) => {
        try {
          const backup = JSON.parse(event.target?.result as string) as BackupData
          const success = this.importAll(backup)
          resolve(success)
        } catch (error) {
          reject(error)
        }
      }

      reader.onerror = () => reject(reader.error)
      reader.readAsText(file)
    })
  }
}

/**
 * 备份数据结构
 */
export interface BackupData {
  version: number
  exportedAt: string
  data: {
    timeEntries: TimeEntry[]
    dailyGoals: Record<string, DailyGoal>
    progressiveConfig: ProgressiveGoal | null
    matchPlans: WorldCupMatch[]
    userSettings: UserSettings | null
  }
}
```

---

## 6. 使用示例

### 6.1 基础使用

```typescript
import { storage, TimeEntryStorage, DailyGoalStorage } from '@/lib/storage'
import { getTodayEntries, calculateDailyStats, getWeekEntries } from '@/lib/queries'
import { format } from 'date-fns'

// ========== 写入时间记录 ==========
const jobEntryResult = TimeEntryStorage.add({
  category: 'job',
  startTime: '2026-06-25T09:00:00+08:00',
  endTime: '2026-06-25T11:00:00+08:00',
  duration: 120,
  note: '刷招聘网站 + 看面经',
})

if (jobEntryResult.success) {
  console.log('✅ 记录已保存:', jobEntryResult.data?.id)
}

// ========== 读取今日数据 ==========
const today = format(new Date(), 'yyyy-MM-dd')
const todayEntries = getTodayEntries(today)

console.log('今日记录数:', todayEntries.length)
// → 今日记录数: 3

todayEntries.forEach(entry => {
  console.log(`${entry.category}: ${entry.duration}分钟`)
})
// → job: 120分钟
// → worldcup_watch: 90分钟
// → fitness: 45分钟

// ========== 计算今日统计 ==========
const stats = calculateDailyStats(today)

console.log('今日总时长:', stats.totalDuration, '分钟')
// → 今日总时长: 255 分钟

console.log('类别统计:', stats.breakdown)
// → { job: 120, sleep: 0, fitness: 45, worldcup_watch: 90, worldcup_analysis: 0 }

console.log('目标达成:', stats.goalsMet)
// → { job: true, sleep: false, fitness: true }
```

### 6.2 渐进式目标管理

```typescript
import { ProgressiveGoalStorage, DEFAULT_PROGRESSIVE_GOAL } from '@/lib/storage'
import { format, parseISO, differenceInDays } from 'date-fns'

// ========== 初始化渐进式目标 ==========
const config = ProgressiveGoalStorage.get() || DEFAULT_PROGRESSIVE_GOAL

console.log('当前求职目标:', config.currentJobTarget, '分钟')
// → 当前求职目标: 120 分钟

console.log('最终目标:', config.targetJobTarget, '分钟')
// → 最终目标: 300 分钟

// ========== 更新连续达标状态 ==========
function updateConsecutiveDays(date: string, goalMet: boolean) {
  const config = ProgressiveGoalStorage.get()
  if (!config) return

  if (goalMet) {
    config.currentConsecutiveMet++
    config.currentConsecutiveMissed = 0
  } else {
    config.currentConsecutiveMissed++
    config.currentConsecutiveMet = 0
  }

  // 检查是否需要调整目标
  const lastAdjustment = config.lastAdjustmentDate
    ? parseISO(config.lastAdjustmentDate)
    : parseISO(config.startDate)

  const daysSinceLastAdjustment = differenceInDays(new Date(), lastAdjustment)

  // 每周检查一次
  if (daysSinceLastAdjustment >= 7) {
    if (config.currentConsecutiveMet >= config.adjustmentRule.consecutiveDaysToIncrease) {
      // 连续达标 → 递增目标
      config.currentJobTarget = Math.min(
        config.currentJobTarget + config.incrementStep,
        config.adjustmentRule.maxTarget
      )
      config.currentConsecutiveMet = 0
      config.lastAdjustmentDate = format(new Date(), 'yyyy-MM-dd')
      console.log('🎯 目标提升至:', config.currentJobTarget, '分钟')
    } else if (config.currentConsecutiveMissed >= config.adjustmentRule.consecutiveDaysToDecrease) {
      // 连续未达标 → 递减目标
      config.currentJobTarget = Math.max(
        config.currentJobTarget - config.incrementStep,
        config.adjustmentRule.minTarget
      )
      config.currentConsecutiveMissed = 0
      config.lastAdjustmentDate = format(new Date(), 'yyyy-MM-dd')
      console.log('⚠️ 目标降低至:', config.currentJobTarget, '分钟')
    }
  }

  ProgressiveGoalStorage.save(config)
}

// 模拟连续3天达标
updateConsecutiveDays(format(new Date(), 'yyyy-MM-dd'), true)
updateConsecutiveDays(format(new Date(Date.now() - 86400000), 'yyyy-MM-dd'), true)
updateConsecutiveDays(format(new Date(Date.now() - 172800000), 'yyyy-MM-dd'), true)
// → 第三天后自动触发：目标提升至 150 分钟
```

### 6.3 降级策略实现

```typescript
import { DailyGoalStorage, TimeEntryStorage } from '@/lib/storage'
import { getFitnessModeBySleep, shouldDegradeFitness } from '@/lib/queries'
import { format } from 'date-fns'

// ========== 场景：昨日睡眠不足 4 小时 ==========
const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd')
const yesterdayGoal = DailyGoalStorage.getByDate(yesterday)

if (yesterdayGoal && yesterdayGoal.actualSleep < 240) { // 4小时
  console.log('⚠️ 昨日睡眠不足，今日健身应降级为有氧模式')

  // 检查今日是否需要降级
  const today = format(new Date(), 'yyyy-MM-dd')
  const todayGoal = DailyGoalStorage.getByDate(today)

  if (todayGoal && shouldDegradeFitness(todayGoal)) {
    // 更新今日目标，标记降级
    todayGoal.isDegraded = true
    todayGoal.fitnessMode = 'cardio'
    DailyGoalStorage.save(todayGoal)

    console.log('✅ 今日健身已降级为有氧模式')

    // 当用户记录健身活动时，默认使用有氧模式
    const fitnessEntry = TimeEntryStorage.add({
      category: 'fitness',
      startTime: new Date().toISOString(),
      endTime: new Date().toISOString(),
      duration: 30,
      fitnessMode: 'cardio', // 自动应用降级模式
      note: '有氧慢跑（睡眠不足降级）',
    })
  }
}
```

### 6.4 数据迁移演示

```typescript
import { storage, DataMigrator } from '@/lib/storage'

// ========== 应用启动时执行迁移 ==========
async function initializeApp() {
  // 1. 执行数据迁移
  const migrator = new DataMigrator(storage)
  const migrationSuccess = await migrator.migrate()

  if (!migrationSuccess) {
    console.error('❌ 数据迁移失败，建议备份后重置')
    return
  }

  // 2. 加载用户设置
  const settings = storage.get<UserSettings>('user_settings')
  console.log('当前设置:', settings)

  // 3. 加载渐进式目标
  const progressiveConfig = storage.get<ProgressiveGoal>('progressive_config')
  console.log('当前求职目标:', progressiveConfig?.currentJobTarget)

  // 4. 正常加载应用...
}

initializeApp()
```

### 6.5 数据备份与恢复

```typescript
import { BackupManager } from '@/lib/storage'

// ========== 导出数据 ==========
const backupManager = new BackupManager(storage)

// 导出为 JSON 文件
function exportBackup() {
  backupManager.exportToFile()
  // → 自动下载文件：lifebalance_backup_2026-06-25_143025.json
}

// 导出为对象（可用于 API 上传）
const backupData = backupManager.exportAll()
console.log('备份时间:', backupData.exportedAt)
console.log('记录总数:', backupData.data.timeEntries.length)

// ========== 导入数据 ==========
async function importBackup(file: File) {
  try {
    const success = await backupManager.importFromFile(file)
    if (success) {
      console.log('✅ 数据恢复成功')
    } else {
      console.error('❌ 数据恢复失败')
    }
  } catch (error) {
    console.error('导入出错:', error)
  }
}
```

---

## 7. 错误处理与验证

### 7.1 数据完整性检查

```typescript
/**
 * 数据完整性校验器
 */
export class DataValidator {
  /**
   * 验证所有存储数据的完整性
   */
  static validateAll(): ValidationResult {
    const errors: string[] = []
    const warnings: string[] = []

    // 1. 验证时间记录
    const entries = storage.get<TimeEntry[]>('time_entries') || []
    const invalidEntries = entries.filter(e => !this.isValidTimeEntry(e))
    if (invalidEntries.length > 0) {
      errors.push(`发现 ${invalidEntries.length} 条无效的时间记录`)
    }

    // 2. 验证每日目标
    const goals = storage.get<Record<string, DailyGoal>>('daily_goals') || {}
    Object.entries(goals).forEach(([date, goal]) => {
      if (!this.isValidDailyGoal(goal)) {
        errors.push(`日期 ${date} 的目标数据无效`)
      }

      // 检查实际值是否超过目标值太多（可能是录入错误）
      if (goal.actualJob > goal.jobTarget * 2) {
        warnings.push(`日期 ${date} 的求职时间异常偏高`)
      }
    })

    // 3. 验证渐进式配置
    const config = storage.get<ProgressiveGoal>('progressive_config')
    if (!config) {
      warnings.push('未找到渐进式目标配置，将使用默认值')
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    }
  }

  private static isValidTimeEntry(entry: unknown): entry is TimeEntry {
    // 实现见 3.1 节
    return true // 简化实现
  }

  private static isValidDailyGoal(goal: unknown): goal is DailyGoal {
    // 实现见 3.1 节
    return true // 简化实现
  }
}

export interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
}
```

### 7.2 异常处理策略

```typescript
/**
 * 错误处理工具
 */
export class StorageError extends Error {
  constructor(
    public code: string,
    message: string,
    public originalError?: Error
  ) {
    super(message)
    this.name = 'StorageError'
  }
}

/**
 * 重试机制（用于 LocalStorage 写入失败的情况）
 */
export async function retryOperation<T>(
  operation: () => T,
  maxRetries: number = 3,
  delay: number = 100
): Promise<T> {
  let lastError: Error

  for (let i = 0; i < maxRetries; i++) {
    try {
      return operation()
    } catch (error) {
      lastError = error as Error
      console.warn(`Operation failed (attempt ${i + 1}/${maxRetries}):`, error)

      if (i < maxRetries - 1) {
        await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, i)))
      }
    }
  }

  throw new StorageError(
    'OPERATION_FAILED',
    `Operation failed after ${maxRetries} retries`,
    lastError
  )
}

// 使用示例
const entries = await retryOperation(() => {
  return TimeEntryStorage.getAll()
})
```

---

## 8. 性能优化建议

### 8.1 索引策略

由于 LocalStorage 不支持索引，建议在前端维护内存索引：

```typescript
/**
 * 内存索引（应用启动时构建）
 */
export class TimeEntryIndex {
  private byDate: Map<string, TimeEntry[]> = new Map()
  private byCategory: Map<TimeCategory, TimeEntry[]> = new Map()

  constructor(entries: TimeEntry[]) {
    this.buildIndex(entries)
  }

  private buildIndex(entries: TimeEntry[]): void {
    entries.forEach(entry => {
      // 按日期索引
      const date = format(parseISO(entry.startTime), 'yyyy-MM-dd')
      if (!this.byDate.has(date)) {
        this.byDate.set(date, [])
      }
      this.byDate.get(date)!.push(entry)

      // 按类别索引
      if (!this.byCategory.has(entry.category)) {
        this.byCategory.set(entry.category, [])
      }
      this.byCategory.get(entry.category)!.push(entry)
    })
  }

  /**
   * 获取某日期的记录（O(1)）
   */
  getByDate(date: string): TimeEntry[] {
    return this.byDate.get(date) || []
  }

  /**
   * 获取某类别的记录（O(1)）
   */
  getByCategory(category: TimeCategory): TimeEntry[] {
    return this.byCategory.get(category) || []
  }
}
```

### 8.2 数据分页（适用于记录数 > 1000 的场景）

```typescript
/**
 * 分页查询时间记录
 */
export function paginateEntries(
  page: number,
  pageSize: number = 50,
  filter?: {
    category?: TimeCategory
    startDate?: string
    endDate?: string
  }
): {
  entries: TimeEntry[]
  total: number
  hasMore: boolean
} {
  let entries = TimeEntryStorage.getAll()

  // 应用过滤
  if (filter?.category) {
    entries = entries.filter(e => e.category === filter.category)
  }
  if (filter?.startDate) {
    entries = entries.filter(e => e.startTime >= filter.startDate!)
  }
  if (filter?.endDate) {
    entries = entries.filter(e => e.endTime <= filter.endDate!)
  }

  // 按时间倒序排序
  entries.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())

  const total = entries.length
  const start = page * pageSize
  const end = start + pageSize
  const pagedEntries = entries.slice(start, end)

  return {
    entries: pagedEntries,
    total,
    hasMore: end < total,
  }
}
```

### 8.3 防抖写入

```typescript
/**
 * 防抖写入工具（减少频繁写入 LocalStorage 的开销）
 */
export class DebouncedWriter {
  private queue: Map<string, unknown> = new Map()
  private timeoutId: NodeJS.Timeout | null = null
  private readonly delay: number

  constructor(delay: number = 500) {
    this.delay = delay
  }

  /**
   * 写入队列
   */
  enqueue(key: string, value: unknown): void {
    this.queue.set(key, value)

    if (this.timeoutId) {
      clearTimeout(this.timeoutId)
    }

    this.timeoutId = setTimeout(() => {
      this.flush()
    }, this.delay)
  }

  /**
   * 立即刷新队列
   */
  private flush(): void {
    this.queue.forEach((value, key) => {
      storage.set(key, value)
    })
    this.queue.clear()
    this.timeoutId = null
  }
}
```

---

## 📚 附录

### A. 依赖安装

```bash
npm install date-fns uuid
npm install -D @types/uuid
```

### B. 工具函数（src/lib/utils.ts）

```typescript
import { v4 as uuidv4 } from 'uuid'
import { format, parseISO, startOfDay, endOfDay } from 'date-fns'

/**
 * 生成唯一 ID
 */
export function generateId(): string {
  return uuidv4()
}

/**
 * 格式化时长为可读文本
 *
 * @param minutes - 分钟数
 * @returns "X小时Y分钟" 或 "Y分钟"
 */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60

  if (hours > 0) {
    return `${hours}小时${mins > 0 ? mins + '分钟' : ''}`
  }
  return `${mins}分钟`
}

/**
 * 计算时间差（分钟）
 */
export function calculateDuration(startTime: string, endTime: string): number {
  const start = parseISO(startTime)
  const end = parseISO(endTime)
  return differenceInMinutes(end, start)
}

/**
 * 获取今日起始时间
 */
export function getTodayStart(): Date {
  return startOfDay(new Date())
}

/**
 * 获取今日结束时间
 */
export function getTodayEnd(): Date {
  return endOfDay(new Date())
}
```

---

## 🎯 关键设计决策

### D1: 为什么使用字符串而非 Date 对象？

**决策**: 所有日期时间字段使用 ISO 8601 字符串存储，而非 Date 对象

**理由**:
- JSON 序列化时 Date 对象会丢失类型信息
- 字符串更易于调试和跨平台兼容
- 使用时通过 date-fns 解析，性能影响可忽略

### D2: 为什么要分离 worldcup_watch 和 worldcup_analysis？

**决策**: 两个类别独立追踪，分别统计

**理由**:
- 符合 PRD 需求：分析时间与观赛时间分开管理
- 便于后续分析观赛效率（分析时间/观赛时间比值）
- 可以为两者设置不同的配额限制

### D3: 每日目标为什么要使用对象而非数组？

**决策**: `daily_goals` 使用 `Record<string, DailyGoal>` 结构，以日期为 key

**理由**:
- O(1) 时间复杂度访问指定日期的目标
- 符合 LocalStorage 的键值对特性
- 避免频繁解析大数组

### D4: 睡眠归属为什么要特殊处理？

**决策**: 凌晨 0-5 点的睡眠归属到前一天

**理由**:
- 符合用户自然作息习惯
- 便于统计"昨晚睡了多少"而不是"今天睡了多少"
- 避免跨天睡眠被重复计算

---

*文档版本：v1.0*
*最后更新：2026-06-25*
*作者：Data Architecture Team*
