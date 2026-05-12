import type { Workout, WorkoutCategory, WorkoutDifficulty, WorkoutExercise } from '../domain/workout';
import { getExerciseIllustrationMeta } from '../../../assets/illustrations/illustrationMap';

type CategoryPlan = {
  category: WorkoutCategory;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  exercises: Omit<
    WorkoutExercise,
    'id' | 'illustrationKey' | 'illustrationAltFr' | 'illustrationAltEn' | 'visualStepsFr' | 'visualStepsEn'
    | 'assetPath'
  >[];
};

const stopWarningFr =
  'Restez près d’une chaise stable. Arrêtez si vous ressentez une douleur, des vertiges, une gêne dans la poitrine ou un essoufflement inhabituel.';
const stopWarningEn =
  'Stay near a stable chair. Stop if you feel pain, dizziness, chest discomfort, or unusual shortness of breath.';

const plans: CategoryPlan[] = [
  {
    category: 'postureSupport',
    titleFr: 'Posture douce',
    titleEn: 'Gentle posture',
    descriptionFr: 'Une séance debout ou assise pour ouvrir la poitrine et relâcher les épaules.',
    descriptionEn: 'A standing or seated session to open the chest and relax the shoulders.',
    exercises: [
      {
        nameFr: 'Respiration grande posture',
        nameEn: 'Tall posture breathing',
        instructionFr: 'Asseyez-vous ou tenez-vous debout, dos long, puis respirez lentement.',
        instructionEn: 'Sit or stand tall with a long back, then breathe slowly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Respirations lentes',
      },
      {
        nameFr: 'Cercles d épaules lents',
        nameEn: 'Slow shoulder circles',
        instructionFr: 'Faites de petits cercles avec les épaules, sans forcer.',
        instructionEn: 'Make small shoulder circles without forcing the movement.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Comptez de 1 à 8',
      },
      {
        nameFr: 'Menton rentré doux',
        nameEn: 'Gentle chin tuck',
        instructionFr: 'Rentrez doucement le menton comme pour allonger la nuque.',
        instructionEn: 'Gently draw the chin back as if lengthening the neck.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Tenez 2 secondes',
      },
      {
        nameFr: 'Ouverture de poitrine',
        nameEn: 'Chest opener',
        instructionFr: 'Ouvrez les bras sur les côtés, puis revenez lentement.',
        instructionEn: 'Open the arms to the sides, then return slowly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Ouvrez puis fermez',
      },
      {
        nameFr: 'Grandissement final',
        nameEn: 'Final tall reach',
        instructionFr: 'Allongez doucement le dos et relâchez les épaules.',
        instructionEn: 'Gently lengthen the back and relax the shoulders.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Respirez lentement',
      },
    ],
  },
  {
    category: 'legStrength',
    titleFr: 'Jambes stables',
    titleEn: 'Steady legs',
    descriptionFr: 'Des mouvements lents près d une chaise pour renforcer les jambes sans impact.',
    descriptionEn: 'Slow chair-supported movements to strengthen the legs without impact.',
    exercises: [
      {
        nameFr: 'Lever de talons avec chaise',
        nameEn: 'Chair-supported heel raises',
        instructionFr: 'Tenez la chaise, montez les talons lentement, puis redescendez.',
        instructionEn: 'Hold the chair, slowly lift the heels, then lower them.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Montez 2, descendez 2',
      },
      {
        nameFr: 'Extension de genou assise',
        nameEn: 'Seated knee extension',
        instructionFr: 'Assis, tendez une jambe doucement, puis changez de côté.',
        instructionEn: 'Seated, gently straighten one leg, then switch sides.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Alternez les jambes',
      },
      {
        nameFr: 'Mini flexions avec chaise',
        nameEn: 'Chair-supported mini squats',
        instructionFr: 'Pliez légèrement les genoux, dos long, amplitude petite.',
        instructionEn: 'Bend the knees slightly with a long back and small range.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Petit et lent',
      },
      {
        nameFr: 'Pas latéraux doux',
        nameEn: 'Gentle side steps',
        instructionFr: 'Faites un petit pas sur le côté, puis revenez au centre.',
        instructionEn: 'Take a small step to the side, then return to center.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Côté, centre',
      },
      {
        nameFr: 'Marche assise contrôlée',
        nameEn: 'Controlled seated march',
        instructionFr: 'Assis, levez un genou à la fois lentement.',
        instructionEn: 'Seated, lift one knee at a time slowly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Gauche, droite',
      },
    ],
  },
  {
    category: 'balance',
    titleFr: 'Équilibre calme',
    titleEn: 'Calm balance',
    descriptionFr: 'Un travail d équilibre simple avec support de chaise et mouvements contrôlés.',
    descriptionEn: 'Simple balance work with chair support and controlled movements.',
    exercises: [
      {
        nameFr: 'Transfert de poids',
        nameEn: 'Weight shifts',
        instructionFr: 'Tenez la chaise et déplacez doucement le poids d un pied à l autre.',
        instructionEn: 'Hold the chair and gently shift weight from one foot to the other.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Déplacez lentement',
      },
      {
        nameFr: 'Pointe du pied devant',
        nameEn: 'Front toe taps',
        instructionFr: 'Touchez le sol devant vous avec la pointe du pied, puis changez.',
        instructionEn: 'Tap the floor in front with the toes, then switch.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Touchez puis revenez',
      },
      {
        nameFr: 'Pointe du pied côté',
        nameEn: 'Side toe taps',
        instructionFr: 'Touchez le sol sur le côté avec la pointe du pied.',
        instructionEn: 'Tap the floor to the side with the toes.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Touchez sur le côté',
      },
      {
        nameFr: 'Station pieds rapprochés',
        nameEn: 'Narrow stance hold',
        instructionFr: 'Rapprochez les pieds sans les coller et gardez la chaise près de vous.',
        instructionEn: 'Bring feet closer without touching and keep the chair nearby.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Tenez et respirez',
      },
      {
        nameFr: 'Regard stable',
        nameEn: 'Steady gaze',
        instructionFr: 'Fixez un point devant vous et respirez calmement.',
        instructionEn: 'Look at one point ahead and breathe calmly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Regard stable',
      },
    ],
  },
  {
    category: 'flexibility',
    titleFr: 'Souplesse douce',
    titleEn: 'Gentle flexibility',
    descriptionFr: 'Des étirements légers assis ou debout, sans position au sol.',
    descriptionEn: 'Light seated or standing stretches with no floor positions.',
    exercises: [
      {
        nameFr: 'Inclinaison du cou douce',
        nameEn: 'Gentle neck tilt',
        instructionFr: 'Inclinez l oreille vers l épaule sans tirer, puis changez.',
        instructionEn: 'Tilt the ear toward the shoulder without pulling, then switch.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Étirement doux',
      },
      {
        nameFr: 'Étirement des mollets',
        nameEn: 'Calf stretch',
        instructionFr: 'Tenez la chaise, reculez un pied et gardez le talon au sol.',
        instructionEn: 'Hold the chair, step one foot back, and keep the heel down.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Tenez doucement',
      },
      {
        nameFr: 'Rotation assise du buste',
        nameEn: 'Seated trunk turn',
        instructionFr: 'Tournez doucement le buste, mains sur les cuisses.',
        instructionEn: 'Gently turn the trunk with hands on thighs.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Tournez lentement',
      },
      {
        nameFr: 'Étirement arrière des jambes assis',
        nameEn: 'Seated hamstring stretch',
        instructionFr: 'Tendez une jambe devant vous et penchez-vous très légèrement.',
        instructionEn: 'Extend one leg forward and lean very slightly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Sans rebond',
      },
      {
        nameFr: 'Poignets et doigts',
        nameEn: 'Wrists and fingers',
        instructionFr: 'Ouvrez et fermez les mains, puis tournez doucement les poignets.',
        instructionEn: 'Open and close the hands, then gently circle the wrists.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Ouvrez, fermez',
      },
    ],
  },
  {
    category: 'breathingRelaxation',
    titleFr: 'Respiration calme',
    titleEn: 'Calm breathing',
    descriptionFr: 'Une séance apaisante pour ralentir le rythme et relâcher les tensions.',
    descriptionEn: 'A calming session to slow the pace and release tension.',
    exercises: [
      {
        nameFr: 'Respiration mains sur côtes',
        nameEn: 'Rib breathing',
        instructionFr: 'Placez les mains sur les côtes et sentez la respiration s élargir.',
        instructionEn: 'Place hands on the ribs and feel the breath widen.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Inspirez 3, soufflez 4',
      },
      {
        nameFr: 'Relâchement des épaules',
        nameEn: 'Shoulder release',
        instructionFr: 'Montez les épaules doucement, puis relâchez.',
        instructionEn: 'Gently lift the shoulders, then release.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Montez, relâchez',
      },
      {
        nameFr: 'Souffle long',
        nameEn: 'Long exhale',
        instructionFr: 'Inspirez naturellement, puis soufflez un peu plus longtemps.',
        instructionEn: 'Breathe in naturally, then exhale a little longer.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Souffle long',
      },
      {
        nameFr: 'Mains ouvertes',
        nameEn: 'Open hands',
        instructionFr: 'Ouvrez les mains à l inspiration, relâchez à l expiration.',
        instructionEn: 'Open the hands on inhale, relax them on exhale.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Ouvrez, relâchez',
      },
      {
        nameFr: 'Pause calme',
        nameEn: 'Quiet pause',
        instructionFr: 'Restez assis ou debout confortablement et respirez.',
        instructionEn: 'Sit or stand comfortably and breathe.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Respiration calme',
      },
    ],
  },
  {
    category: 'coreStability',
    titleFr: 'Centre stable',
    titleEn: 'Stable core',
    descriptionFr: 'Des exercices assis et debout pour soutenir le tronc sans aller au sol.',
    descriptionEn: 'Seated and standing exercises to support the trunk without going to the floor.',
    exercises: [
      {
        nameFr: 'Gainage assis doux',
        nameEn: 'Gentle seated bracing',
        instructionFr: 'Assis, grandissez-vous et engagez doucement le ventre en respirant.',
        instructionEn: 'Seated, sit tall and gently engage the belly while breathing.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Respirez et tenez',
      },
      {
        nameFr: 'Marche assise lente',
        nameEn: 'Slow seated march',
        instructionFr: 'Levez un genou à la fois en gardant le buste stable.',
        instructionEn: 'Lift one knee at a time while keeping the trunk steady.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Buste stable',
      },
      {
        nameFr: 'Pression mains-cuisses',
        nameEn: 'Hand-to-thigh press',
        instructionFr: 'Pressez doucement une main contre la cuisse opposée, puis changez.',
        instructionEn: 'Gently press one hand into the opposite thigh, then switch.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Pressez 3 secondes',
      },
      {
        nameFr: 'Inclinaison latérale assise',
        nameEn: 'Seated side bend',
        instructionFr: 'Inclinez légèrement le buste sur le côté, puis revenez.',
        instructionEn: 'Lean the trunk slightly to the side, then return.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Petit mouvement',
      },
      {
        nameFr: 'Posture stable debout',
        nameEn: 'Stable standing posture',
        instructionFr: 'Debout près de la chaise, grandissez-vous et respirez.',
        instructionEn: 'Stand near the chair, grow tall, and breathe.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Grand et calme',
      },
    ],
  },
  {
    category: 'lightCardio',
    titleFr: 'Cardio léger',
    titleEn: 'Light cardio',
    descriptionFr: 'Une mise en mouvement douce sans saut, avec options assises.',
    descriptionEn: 'Gentle movement without jumping, with seated options.',
    exercises: [
      {
        nameFr: 'Marche sur place douce',
        nameEn: 'Gentle march in place',
        instructionFr: 'Marchez lentement sur place, près d une chaise.',
        instructionEn: 'March slowly in place near a chair.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Rythme facile',
      },
      {
        nameFr: 'Pas talon devant',
        nameEn: 'Heel taps forward',
        instructionFr: 'Touchez le talon devant vous, puis changez de pied.',
        instructionEn: 'Tap the heel forward, then switch feet.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Touchez devant',
      },
      {
        nameFr: 'Bras doux alternés',
        nameEn: 'Gentle alternating arms',
        instructionFr: 'Bougez les bras lentement comme une marche confortable.',
        instructionEn: 'Move the arms slowly like a comfortable walk.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Bras détendus',
      },
      {
        nameFr: 'Pas côté lent',
        nameEn: 'Slow side steps',
        instructionFr: 'Faites un petit pas côté, puis revenez sans saut.',
        instructionEn: 'Take a small side step, then return without jumping.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Sans saut',
      },
      {
        nameFr: 'Retour au calme',
        nameEn: 'Cool down march',
        instructionFr: 'Ralentissez la marche et respirez calmement.',
        instructionEn: 'Slow the march and breathe calmly.',
        durationSeconds: 45,
        restSeconds: 15,
        countCue: 'Ralentissez',
      },
    ],
  },
];

const difficultyCycle: WorkoutDifficulty[] = ['beginner', 'beginner', 'intermediate'];

const exerciseIllustrationKeys: Record<WorkoutCategory, string[]> = {
  postureSupport: [
    'posture_back_lengthen',
    'posture_shoulder_roll',
    'posture_chin_tuck',
    'posture_chest_open',
  ],
  legStrength: ['legs_heel_raise', 'legs_knee_lift', 'legs_chair_squat', 'legs_sit_to_stand'],
  balance: [
    'balance_weight_shift',
    'balance_chair_heel_lift',
    'balance_side_step',
    'balance_supported_stand',
  ],
  flexibility: [
    'flexibility_neck_side',
    'flexibility_arm_across_chest',
    'flexibility_seated_reach',
    'flexibility_ankle_circle',
  ],
  breathingRelaxation: [
    'breathing_belly_breath',
    'breathing_slow_inhale',
    'breathing_shoulder_relax',
    'breathing_calm_posture',
  ],
  coreStability: ['core_seated_twist', 'core_tall_sit', 'core_gentle_side_bend', 'core_brace_and_release'],
  lightCardio: ['cardio_march_in_place', 'cardio_step_touch', 'cardio_seated_march', 'cardio_supported_march'],
};

function getWorkoutTiming(difficulty: WorkoutDifficulty) {
  if (difficulty === 'intermediate') {
    return { durationSeconds: 40, restSeconds: 5 };
  }

  return { durationSeconds: 30, restSeconds: 15 };
}

export const seedWorkouts: Workout[] = Array.from({ length: 100 }, (_, index) => {
  const plan = plans[index % plans.length];
  const workoutNumber = index + 1;
  const difficulty = difficultyCycle[index % difficultyCycle.length];
  const timing = getWorkoutTiming(difficulty);

  return {
    id: `workout-${String(workoutNumber).padStart(3, '0')}`,
    titleFr: `${plan.titleFr} ${workoutNumber}`,
    titleEn: `${plan.titleEn} ${workoutNumber}`,
    category: plan.category,
    difficulty,
    durationMinutes: 3,
    descriptionFr: `${plan.descriptionFr} Aucun matériel, à la maison, avec une chaise stable si besoin.`,
    descriptionEn: `${plan.descriptionEn} No equipment, at home, with a stable chair if needed.`,
    safetyNoteFr: stopWarningFr,
    safetyNoteEn: stopWarningEn,
    exercises: plan.exercises.slice(0, 4).map((exercise, exerciseIndex) => {
      const illustrationMeta = getExerciseIllustrationMeta(plan.category, exerciseIndex);

      return {
        id: `workout-${String(workoutNumber).padStart(3, '0')}-exercise-${exerciseIndex + 1}`,
        ...illustrationMeta,
        ...exercise,
        illustrationKey: exerciseIllustrationKeys[plan.category][exerciseIndex],
        durationSeconds: timing.durationSeconds,
        restSeconds: timing.restSeconds,
      };
    }),
  };
});

export const workoutCategories = plans.map((plan) => plan.category);
