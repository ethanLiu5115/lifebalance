/**
 * LifeBalance - TypeScript 类型定义
 *
 * 核心数据类型：
 * - TimeEntry: 时间记录
 * - DailyGoal: 每日目标
 * - ProgressiveGoal: 渐进式目标配置
 * - WorldCupMatch: 世界杯比赛
 * - UserSettings: 用户设置
 */

// ========== 基础类型 ==========

/**
 * 时间记录类别
 * - job: 求职相关活动
 * - worldcup_watch: 世界杯观赛时间
 * - worldcup_analysis: 比赛分析时间（与观赛分开追踪）
 * - sleep: 睡眠时间
 * - fitness: 健身时间
 */
export type TimeCategory = 'job' | 'worldcup_watch' | 'worldcup_analysis' | 'sleep' | 'fitness';

/**
 * 健身模式
 * - strength: 力量训练
 * - cardio: 有氧运动（降级模式）
 */
export type FitnessMode = 'strength' | 'cardio';

/**
 * 目标达成状态
 */
export type GoalStatus = 'not_started' | 'in_progress' | 'met' | 'missed';

// ========== 实体类型 ==========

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
  id: string;

  /** 时间类别 */
  category: TimeCategory;

  /** 开始时间（ISO 8601） */
  startTime: string;

  /** 结束时间（ISO 8601） */
  endTime: string;

  /** 持续时间（分钟） */
  duration: number;

  /** 备注（可选） */
  note?: string;

  /** 健身模式（仅 category='fitness' 时有效） */
  fitnessMode?: FitnessMode;

  /** 创建时间（ISO 8601） */
  createdAt: string;

  /** 更新时间（ISO 8601） */
  updatedAt: string;
}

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
 * - 按录入时间归属到当天，不做特殊处理
 * - 今天录入的睡眠直接显示在今天的睡眠里
 */
export interface DailyGoal {
  /** 日期（YYYY-MM-DD，自然日） */
  date: string;

  // ========== 目标值 ==========
  /** 求职目标时长（分钟） */
  jobTarget: number;
  /** 睡眠目标时长（分钟） */
  sleepTarget: number;
  /** 健身目标次数（次） */
  fitnessTarget: number;
  /** 世界杯分析时间上限（分钟，用于限制每日分析时长） */
  worldcupAnalysisLimit?: number;

  // ========== 实际完成值 ==========
  /** 实际求职时长（分钟） */
  actualJob: number;
  /** 实际睡眠时长（分钟） */
  actualSleep: number;
  /** 实际健身次数（次） */
  actualFitness: number;
  /** 实际观赛时长（分钟） */
  actualWorldcupWatch: number;
  /** 实际分析时长（分钟） */
  actualWorldcupAnalysis: number;

  // ========== 状态标记 ==========
  /** 目标达成状态 */
  isGoalMet: {
    job: boolean;
    sleep: boolean;
    fitness: boolean;
  };

  /** 当日健身模式（可选，用于降级策略） */
  fitnessMode?: FitnessMode;

  /** 是否触发了降级规则 */
  isDegraded?: boolean;

  /** 创建时间 */
  createdAt: string;

  /** 更新时间 */
  updatedAt: string;
}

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
  id: string;

  /** 起始日期（YYYY-MM-DD） */
  startDate: string;

  /** 当前求职目标时长（分钟） */
  currentJobTarget: number;

  /** 初始目标时长（分钟，用于计算进度） */
  initialJobTarget: number;

  /** 最终目标时长（分钟） */
  targetJobTarget: number;

  /** 每次递增的分钟数 */
  incrementStep: number;

  /** 递增间隔（周数） */
  incrementInterval: number;

  /** 调整规则 */
  adjustmentRule: {
    /** 连续达标天数触发递增 */
    consecutiveDaysToIncrease: number;
    /** 连续未达标天数触发递减 */
    consecutiveDaysToDecrease: number;
    /** 最低目标（分钟） */
    minTarget: number;
    /** 最高目标（分钟） */
    maxTarget: number;
  };

  /** 当前连续达标天数 */
  currentConsecutiveMet: number;

  /** 当前连续未达标天数 */
  currentConsecutiveMissed: number;

  /** 最后调整日期（YYYY-MM-DD） */
  lastAdjustmentDate?: string;

  /** 创建时间 */
  createdAt: string;

  /** 更新时间 */
  updatedAt: string;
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
};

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
  id: string;

  /** 球队 A */
  teamA: string;

  /** 球队 B */
  teamB: string;

  /** 比赛时间（ISO 8601） */
  matchTime: string;

  /** 是否计划观看 */
  isWatched: boolean;

  /** 实际观赛时长（分钟，可选） */
  watchDuration?: number;

  /** 这场比赛的分析时长（分钟，可选） */
  analysisDuration?: number;

  /** 比赛阶段（group/round16/quarter/semi/final） */
  stage?: 'group' | 'round16' | 'quarter' | 'semi' | 'final';

  /** 创建时间 */
  createdAt: string;

  /** 更新时间 */
  updatedAt: string;
}

/**
 * 简单的比赛计划（用于快速添加）
 */
export interface MatchPlan {
  /** 比赛 ID */
  matchId: string;

  /** 计划观赛时长（分钟，默认 90） */
  plannedDuration: number;

  /** 是否需要提醒（比赛前 15 分钟） */
  needReminder: boolean;

  /** 是否已完成观赛 */
  isCompleted: boolean;
}

/**
 * 用户设置
 */
export interface UserSettings {
  /** 设置 ID（固定为 'user_settings'） */
  id: string;

  // ========== 目标设置 ==========
  /** 睡眠目标时长（分钟，默认 300 = 5小时） */
  sleepTarget: number;

  /** 健身目标次数（次/周，默认 5） */
  fitnessTargetPerWeek: number;

  /** 世界杯分析时间上限（分钟/天，默认 60） */
  worldcupAnalysisDailyLimit: number;

  // ========== 提醒设置 ==========
  /** 是否启用提醒 */
  remindersEnabled: boolean;

  /** 目标未完成提醒时间（HH:mm，默认 '21:00'） */
  reminderTime: string;

  /** 睡眠提醒时间（HH:mm，默认 '01:00'） */
  sleepReminderTime: string;

  // ========== 主题设置 ==========
  /** 主题模式（light/dark/system） */
  themeMode: 'light' | 'dark' | 'system';

  /** 创建时间 */
  createdAt: string;

  /** 更新时间 */
  updatedAt: string;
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
};

// ========== 响应类型 ==========

/**
 * 通用 API 响应包装
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * 每日统计数据
 */
export interface DailyStats {
  date: string;
  totalEntries: number;
  totalDuration: number;
  breakdown: {
    [category in TimeCategory]: number;
  };
  fitnessCount: number; // 健身次数（仅 fitness 类别有效）
  /** 各分类条目数（次数） */
  counts: {
    job: number;
    sleep: number;
    fitness: number;
    worldcup_watch: number;
    worldcup_analysis: number;
  };
  goalsMet: {
    job: boolean;
    sleep: boolean;
    fitness: boolean;
  };
}

/**
 * 每周统计数据
 */
export interface WeeklyStats {
  startDate: string;
  endDate: string;
  dailyStats: DailyStats[];
  totals: {
    job: number;
    sleep: number;
    fitness: number;
    worldcupWatch: number;
    worldcupAnalysis: number;
  };
  fitnessCompletionRate: number; // 0-1
  jobGoalMetDays: number;
  sleepGoalMetDays: number;
  /** 各分类次数统计 */
  counts: {
    job: number;
    sleep: number;
    fitness: number;
    worldcupWatch: number;
    worldcupAnalysis: number;
  };
}

/**
 * 备份数据结构
 */
export interface BackupData {
  version: number;
  exportedAt: string;
  data: {
    timeEntries: TimeEntry[];
    dailyGoals: Record<string, DailyGoal>;
    progressiveConfig: ProgressiveGoal | null;
    matchPlans: WorldCupMatch[];
    userSettings: UserSettings | null;
  };
}
