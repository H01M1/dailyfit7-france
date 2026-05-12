import type { WorkoutCategory } from '../../features/workouts/domain/workout';

export type ExerciseIllustrationMeta = {
  illustrationKey: string;
  illustrationAltFr: string;
  illustrationAltEn: string;
  visualStepsFr: string[];
  visualStepsEn: string[];
  assetPath?: string;
};

export const categoryLevelIllustrations: Record<WorkoutCategory, ExerciseIllustrationMeta> = {
  postureSupport: {
    illustrationKey: 'posture_3d',
    illustrationAltFr: 'Guide visuel pour les mouvements de posture douce.',
    illustrationAltEn: 'Visual guide for gentle posture movements.',
    visualStepsFr: ['Position stable', 'Dos long', 'Mouvement doux'],
    visualStepsEn: ['Stable position', 'Long back', 'Gentle movement'],
    assetPath: 'src/assets/illustrations/posture_3d.png',
  },
  legStrength: {
    illustrationKey: 'legs_3d',
    illustrationAltFr: 'Guide visuel pour renforcer doucement les jambes.',
    illustrationAltEn: 'Visual guide for gently strengthening the legs.',
    visualStepsFr: ['Chaise proche', 'Mouvement contrôlé', 'Revenez lentement'],
    visualStepsEn: ['Chair nearby', 'Controlled movement', 'Return slowly'],
    assetPath: 'src/assets/illustrations/legs_3d.png',
  },
  balance: {
    illustrationKey: 'balance_3d',
    illustrationAltFr: 'Guide visuel pour travailler l’équilibre en douceur.',
    illustrationAltEn: 'Visual guide for gentle balance practice.',
    visualStepsFr: ['Appui stable', 'Petit mouvement', 'Restez calme'],
    visualStepsEn: ['Stable support', 'Small movement', 'Stay calm'],
    assetPath: 'src/assets/illustrations/balance_3d.png',
  },
  flexibility: {
    illustrationKey: 'flexibility_3d',
    illustrationAltFr: 'Guide visuel pour les étirements doux.',
    illustrationAltEn: 'Visual guide for gentle flexibility movements.',
    visualStepsFr: ['Dos long', 'Étirez sans forcer', 'Relâchez doucement'],
    visualStepsEn: ['Long back', 'Stretch without forcing', 'Release gently'],
    assetPath: 'src/assets/illustrations/flexibility_3d.png',
  },
  breathingRelaxation: {
    illustrationKey: 'breathing_3d',
    illustrationAltFr: 'Guide visuel pour la respiration calme et la détente.',
    illustrationAltEn: 'Visual guide for calm breathing and relaxation.',
    visualStepsFr: ['Installez-vous', 'Respirez doucement', 'Soufflez lentement'],
    visualStepsEn: ['Get comfortable', 'Breathe gently', 'Exhale slowly'],
    assetPath: 'src/assets/illustrations/breathing_3d.png',
  },
  coreStability: {
    illustrationKey: 'core_3d',
    illustrationAltFr: 'Guide visuel pour la stabilité du centre du corps.',
    illustrationAltEn: 'Visual guide for core stability.',
    visualStepsFr: ['Buste stable', 'Ventre engagé doucement', 'Respirez'],
    visualStepsEn: ['Stable trunk', 'Gently engage the belly', 'Breathe'],
    assetPath: 'src/assets/illustrations/core_3d.png',
  },
  lightCardio: {
    illustrationKey: 'cardio_3d',
    illustrationAltFr: 'Guide visuel pour le cardio léger sans saut.',
    illustrationAltEn: 'Visual guide for light cardio without jumping.',
    visualStepsFr: ['Rythme facile', 'Sans saut', 'Respirez calmement'],
    visualStepsEn: ['Easy pace', 'No jumping', 'Breathe calmly'],
    assetPath: 'src/assets/illustrations/cardio_3d.png',
  },
};

const exerciseIllustrations: Record<WorkoutCategory, ExerciseIllustrationMeta[]> = {
  postureSupport: [
    {
      illustrationKey: 'posture_back_lengthen',
      illustrationAltFr: 'Personne qui allonge doucement le dos avec une posture stable.',
      illustrationAltEn: 'Person gently lengthening the back with stable posture.',
      visualStepsFr: ['Dos long', 'Épaules relâchées', 'Respirez doucement'],
      visualStepsEn: ['Long back', 'Relax shoulders', 'Breathe gently'],
    },
    {
      illustrationKey: 'posture_shoulder_roll',
      illustrationAltFr: 'Personne faisant de petits cercles lents avec les épaules.',
      illustrationAltEn: 'Person making small slow shoulder rolls.',
      visualStepsFr: ['Tenez-vous stable', 'Faites de petits cercles', 'Restez doux'],
      visualStepsEn: ['Stay steady', 'Make small circles', 'Keep it gentle'],
    },
    {
      illustrationKey: 'posture_chin_tuck',
      illustrationAltFr: 'Personne qui rentre doucement le menton pour allonger la nuque.',
      illustrationAltEn: 'Person gently drawing the chin back to lengthen the neck.',
      visualStepsFr: ['Regard devant', 'Menton légèrement rentré', 'Nuque longue'],
      visualStepsEn: ['Look ahead', 'Draw chin back slightly', 'Keep neck long'],
    },
    {
      illustrationKey: 'posture_chest_open',
      illustrationAltFr: 'Personne ouvrant doucement les bras pour détendre la poitrine.',
      illustrationAltEn: 'Person gently opening the arms to relax the chest.',
      visualStepsFr: ['Bras devant', 'Ouvrez doucement', 'Revenez au centre'],
      visualStepsEn: ['Arms forward', 'Open gently', 'Return to center'],
    },
  ],
  legStrength: [
    {
      illustrationKey: 'legs_heel_raise',
      illustrationAltFr: 'Personne tenant une chaise et montant doucement sur les talons.',
      illustrationAltEn: 'Person holding a chair and gently lifting the heels.',
      visualStepsFr: ['Tenez la chaise', 'Montez les talons', 'Redescendez lentement'],
      visualStepsEn: ['Hold the chair', 'Lift heels', 'Lower slowly'],
    },
    {
      illustrationKey: 'legs_knee_lift',
      illustrationAltFr: 'Personne qui lève doucement un genou avec appui stable.',
      illustrationAltEn: 'Person gently lifting one knee with stable support.',
      visualStepsFr: ['Appui stable', 'Levez un genou', 'Alternez doucement'],
      visualStepsEn: ['Stable support', 'Lift one knee', 'Alternate gently'],
    },
    {
      illustrationKey: 'legs_chair_squat',
      illustrationAltFr: 'Personne près d’une chaise faisant une petite flexion des genoux.',
      illustrationAltEn: 'Person near a chair doing a small knee bend.',
      visualStepsFr: ['Tenez la chaise', 'Pliez un peu les genoux', 'Remontez doucement'],
      visualStepsEn: ['Hold the chair', 'Bend knees slightly', 'Rise gently'],
    },
    {
      illustrationKey: 'legs_sit_to_stand',
      illustrationAltFr: 'Personne qui se prépare à s’asseoir ou se lever avec contrôle.',
      illustrationAltEn: 'Person preparing to sit or stand with control.',
      visualStepsFr: ['Pieds stables', 'Buste long', 'Mouvement lent'],
      visualStepsEn: ['Stable feet', 'Long trunk', 'Slow movement'],
    },
  ],
  balance: [
    {
      illustrationKey: 'balance_weight_shift',
      illustrationAltFr: 'Personne près d’une chaise qui déplace le poids d’un pied à l’autre.',
      illustrationAltEn: 'Person near a chair shifting weight from one foot to the other.',
      visualStepsFr: ['Chaise proche', 'Poids à gauche', 'Poids à droite'],
      visualStepsEn: ['Chair nearby', 'Weight left', 'Weight right'],
    },
    {
      illustrationKey: 'balance_chair_heel_lift',
      illustrationAltFr: 'Personne avec une chaise qui soulève doucement les talons.',
      illustrationAltEn: 'Person using a chair and gently lifting the heels.',
      visualStepsFr: ['Tenez la chaise', 'Soulevez les talons', 'Reposez doucement'],
      visualStepsEn: ['Hold the chair', 'Lift heels', 'Lower gently'],
    },
    {
      illustrationKey: 'balance_side_step',
      illustrationAltFr: 'Personne faisant un petit pas de côté avec appui stable.',
      illustrationAltEn: 'Person taking a small side step with stable support.',
      visualStepsFr: ['Petit pas côté', 'Revenez au centre', 'Gardez l’appui'],
      visualStepsEn: ['Small side step', 'Return center', 'Keep support'],
    },
    {
      illustrationKey: 'balance_supported_stand',
      illustrationAltFr: 'Personne debout avec un appui proche pour rester stable.',
      illustrationAltEn: 'Person standing with nearby support to stay steady.',
      visualStepsFr: ['Appui proche', 'Regard devant', 'Respirez calmement'],
      visualStepsEn: ['Support nearby', 'Look ahead', 'Breathe calmly'],
    },
  ],
  flexibility: [
    {
      illustrationKey: 'flexibility_neck_side',
      illustrationAltFr: 'Personne inclinant doucement la tête vers une épaule.',
      illustrationAltEn: 'Person gently tilting the head toward one shoulder.',
      visualStepsFr: ['Dos long', 'Inclinez doucement', 'Changez de côté'],
      visualStepsEn: ['Long back', 'Tilt gently', 'Switch sides'],
    },
    {
      illustrationKey: 'flexibility_arm_across_chest',
      illustrationAltFr: 'Personne étirant doucement un bras devant la poitrine.',
      illustrationAltEn: 'Person gently stretching one arm across the chest.',
      visualStepsFr: ['Bras devant', 'Tirez doucement', 'Respirez'],
      visualStepsEn: ['Arm across', 'Pull gently', 'Breathe'],
    },
    {
      illustrationKey: 'flexibility_seated_reach',
      illustrationAltFr: 'Personne assise qui s’incline légèrement vers l’avant.',
      illustrationAltEn: 'Seated person reaching gently forward.',
      visualStepsFr: ['Asseyez-vous droit', 'Inclinez doucement', 'Revenez lentement'],
      visualStepsEn: ['Sit tall', 'Reach gently', 'Return slowly'],
    },
    {
      illustrationKey: 'flexibility_ankle_circle',
      illustrationAltFr: 'Personne faisant de petits cercles de cheville.',
      illustrationAltEn: 'Person making small ankle circles.',
      visualStepsFr: ['Levez légèrement le pied', 'Petit cercle', 'Changez de côté'],
      visualStepsEn: ['Lift foot slightly', 'Small circle', 'Switch sides'],
    },
  ],
  breathingRelaxation: [
    {
      illustrationKey: 'breathing_belly_breath',
      illustrationAltFr: 'Personne respirant calmement avec les mains sur le ventre.',
      illustrationAltEn: 'Person breathing calmly with hands on the belly.',
      visualStepsFr: ['Mains sur le ventre', 'Inspirez doucement', 'Soufflez lentement'],
      visualStepsEn: ['Hands on belly', 'Breathe in gently', 'Exhale slowly'],
    },
    {
      illustrationKey: 'breathing_slow_inhale',
      illustrationAltFr: 'Personne prenant une inspiration lente et confortable.',
      illustrationAltEn: 'Person taking a slow comfortable inhale.',
      visualStepsFr: ['Installez-vous', 'Inspirez lentement', 'Gardez les épaules basses'],
      visualStepsEn: ['Get comfortable', 'Inhale slowly', 'Keep shoulders low'],
    },
    {
      illustrationKey: 'breathing_shoulder_relax',
      illustrationAltFr: 'Personne qui relâche doucement les épaules en respirant.',
      illustrationAltEn: 'Person gently relaxing the shoulders while breathing.',
      visualStepsFr: ['Montez les épaules', 'Relâchez', 'Respirez'],
      visualStepsEn: ['Lift shoulders', 'Release', 'Breathe'],
    },
    {
      illustrationKey: 'breathing_calm_posture',
      illustrationAltFr: 'Personne assise ou debout avec une posture calme.',
      illustrationAltEn: 'Person sitting or standing with calm posture.',
      visualStepsFr: ['Posture confortable', 'Dos long', 'Soufflez doucement'],
      visualStepsEn: ['Comfortable posture', 'Long back', 'Exhale gently'],
    },
  ],
  coreStability: [
    {
      illustrationKey: 'core_seated_twist',
      illustrationAltFr: 'Personne assise qui tourne doucement le buste.',
      illustrationAltEn: 'Seated person gently turning the trunk.',
      visualStepsFr: ['Asseyez-vous droit', 'Tournez doucement', 'Revenez au centre'],
      visualStepsEn: ['Sit tall', 'Turn gently', 'Return center'],
    },
    {
      illustrationKey: 'core_tall_sit',
      illustrationAltFr: 'Personne assise bien droite avec le buste stable.',
      illustrationAltEn: 'Person sitting tall with a stable trunk.',
      visualStepsFr: ['Pieds au sol', 'Dos long', 'Respirez'],
      visualStepsEn: ['Feet on floor', 'Long back', 'Breathe'],
    },
    {
      illustrationKey: 'core_gentle_side_bend',
      illustrationAltFr: 'Personne inclinant doucement le buste sur le côté.',
      illustrationAltEn: 'Person gently leaning the trunk to the side.',
      visualStepsFr: ['Dos long', 'Inclinez un peu', 'Revenez au centre'],
      visualStepsEn: ['Long back', 'Lean slightly', 'Return center'],
    },
    {
      illustrationKey: 'core_brace_and_release',
      illustrationAltFr: 'Personne engageant puis relâchant doucement le centre du corps.',
      illustrationAltEn: 'Person gently bracing and releasing the core.',
      visualStepsFr: ['Grandissez-vous', 'Engagez doucement', 'Relâchez'],
      visualStepsEn: ['Grow tall', 'Brace gently', 'Release'],
    },
  ],
  lightCardio: [
    {
      illustrationKey: 'cardio_march_in_place',
      illustrationAltFr: 'Personne marchant doucement sur place.',
      illustrationAltEn: 'Person gently marching in place.',
      visualStepsFr: ['Posture stable', 'Marchez doucement', 'Respirez'],
      visualStepsEn: ['Stable posture', 'March gently', 'Breathe'],
    },
    {
      illustrationKey: 'cardio_step_touch',
      illustrationAltFr: 'Personne faisant un petit pas touché sans saut.',
      illustrationAltEn: 'Person doing a small step touch without jumping.',
      visualStepsFr: ['Petit pas', 'Touchez au centre', 'Sans saut'],
      visualStepsEn: ['Small step', 'Touch center', 'No jumping'],
    },
    {
      illustrationKey: 'cardio_seated_march',
      illustrationAltFr: 'Personne assise qui marche doucement sur place.',
      illustrationAltEn: 'Seated person gently marching in place.',
      visualStepsFr: ['Asseyez-vous droit', 'Levez un genou', 'Alternez doucement'],
      visualStepsEn: ['Sit tall', 'Lift one knee', 'Alternate gently'],
    },
    {
      illustrationKey: 'cardio_supported_march',
      illustrationAltFr: 'Personne marchant doucement avec un appui proche.',
      illustrationAltEn: 'Person gently marching with nearby support.',
      visualStepsFr: ['Appui proche', 'Rythme facile', 'Restez stable'],
      visualStepsEn: ['Support nearby', 'Easy pace', 'Stay steady'],
    },
  ],
};

export function getCategoryIllustrationMeta(category: WorkoutCategory) {
  return categoryLevelIllustrations[category];
}

export function getExerciseIllustrationMeta(
  category: WorkoutCategory,
  exerciseIndex: number,
): ExerciseIllustrationMeta {
  const illustrations = exerciseIllustrations[category];
  return illustrations[exerciseIndex % illustrations.length];
}
