export type ProfileSex = 'female' | 'male' | 'other' | 'preferNot' | 'otherPreferNot';

export type ProfileGoal = 'weightLoss' | 'strength' | 'generalHealth' | 'flexibility' | 'balance';

export type ProfileComfortLevel = 'veryGentle' | 'gentle' | 'moderate';

export type ProfileMobilityLevel = 'mostlySeated' | 'standingWithChair' | 'standingNoSupport';

export type PreferredDailyTime = 'morning' | 'afternoon' | 'evening' | 'noPreference';

export type UserProfile = {
  age: number | null;
  sex: ProfileSex;
  weightKg: number | null;
  heightCm: number | null;
  goal: ProfileGoal;
  comfortLevel: ProfileComfortLevel;
  mobilityLevel: ProfileMobilityLevel;
  preferredDailyTime: PreferredDailyTime;
};
