export type WorkoutCategory =
  | 'postureSupport'
  | 'legStrength'
  | 'balance'
  | 'flexibility'
  | 'breathingRelaxation'
  | 'coreStability'
  | 'lightCardio';

export type WorkoutDifficulty = 'beginner' | 'intermediate';

export type WorkoutExercise = {
  id: string;
  nameFr: string;
  nameEn: string;
  instructionFr: string;
  instructionEn: string;
  illustrationKey: string;
  illustrationAltFr: string;
  illustrationAltEn: string;
  visualStepsFr: string[];
  visualStepsEn: string[];
  assetPath?: string;
  durationSeconds: number;
  restSeconds: number;
  countCue: string;
};

export type Workout = {
  id: string;
  titleFr: string;
  titleEn: string;
  category: WorkoutCategory;
  difficulty: WorkoutDifficulty;
  durationMinutes: 3;
  descriptionFr: string;
  descriptionEn: string;
  safetyNoteFr: string;
  safetyNoteEn: string;
  exercises: WorkoutExercise[];
};

export type WorkoutTimerStep =
  | {
      type: 'exercise';
      exercise: WorkoutExercise;
      durationSeconds: number;
    }
  | {
      type: 'rest';
      afterExercise: WorkoutExercise;
      durationSeconds: number;
    };
