import type { WorkoutCategory } from '../../workouts/domain/workout';

export type ProgressMetricKey =
  | 'posture'
  | 'legs'
  | 'balance'
  | 'flexibility'
  | 'breathing'
  | 'core'
  | 'cardio';

export type UserCategoryScores = Record<ProgressMetricKey, number> & {
  updatedAt: string | null;
  lastDecayDateKey: string | null;
};

export type ScoreHistoryReason =
  | 'workout_completed'
  | 'streak_bonus'
  | 'login_bonus'
  | 'missed_days'
  | 'no_workout_day'
  | 'body_check'
  | 'camera_bonus'
  | 'inactivity_decay';

export type ScoreHistoryEntry = {
  id: string;
  category: ProgressMetricKey;
  changeAmount: number;
  reason: ScoreHistoryReason;
  createdAt: string;
};

export type ProgressMetric = {
  key: ProgressMetricKey;
  category: WorkoutCategory;
  labelFr: string;
  labelEn: string;
};

export const progressMetrics: ProgressMetric[] = [
  { key: 'posture', category: 'postureSupport', labelFr: 'Posture', labelEn: 'Posture' },
  { key: 'legs', category: 'legStrength', labelFr: 'Jambes', labelEn: 'Legs' },
  { key: 'balance', category: 'balance', labelFr: 'Équilibre', labelEn: 'Balance' },
  { key: 'flexibility', category: 'flexibility', labelFr: 'Souplesse', labelEn: 'Flexibility' },
  { key: 'breathing', category: 'breathingRelaxation', labelFr: 'Respiration', labelEn: 'Breathing' },
  { key: 'core', category: 'coreStability', labelFr: 'Centre stable', labelEn: 'Core' },
  { key: 'cardio', category: 'lightCardio', labelFr: 'Cardio léger', labelEn: 'Light cardio' },
];
