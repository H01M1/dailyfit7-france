import * as Speech from 'expo-speech';

import type { Locale } from '../../../i18n/translations';

type SpeakOptions = {
  locale: Locale;
};

type ExerciseSpeakOptions = SpeakOptions & {
  exerciseName: string;
  shortInstruction: string;
};

type RestSpeakOptions = SpeakOptions & {
  nextExerciseName?: string;
};

function getSpeechLanguage(locale: Locale) {
  if (locale === 'fr') return 'fr-FR';
  if (locale === 'ja') return 'ja-JP';
  return 'en-US';
}

function cleanInstruction(instruction: string) {
  return instruction
    .replace(/\s+/g, ' ')
    .split(/[.!?。]/)[0]
    .trim();
}

function speak(message: string, locale: Locale) {
  void Speech.stop();
  Speech.speak(message, {
    language: getSpeechLanguage(locale),
    pitch: 1.0,
    rate: 0.82,
  });
}

export function isVoiceGuidanceAvailable() {
  return typeof Speech.speak === 'function';
}

export function stopVoiceGuidance() {
  void Speech.stop();
}

export function speakWorkoutStart({ locale }: SpeakOptions) {
  if (locale === 'fr') {
    speak('La séance commence. Bougez doucement.', locale);
    return;
  }

  if (locale === 'ja') {
    speak('運動を始めます。ゆっくり動きましょう。', locale);
    return;
  }

  speak('The session is starting. Move gently.', locale);
}

export function speakExerciseStart({
  exerciseName,
  locale,
  shortInstruction,
}: ExerciseSpeakOptions) {
  const instruction = cleanInstruction(shortInstruction);

  if (locale === 'fr') {
    speak(`Prochain mouvement : ${exerciseName}. ${instruction}`, locale);
    return;
  }

  if (locale === 'ja') {
    speak(`次の動き：${exerciseName}。${instruction}`, locale);
    return;
  }

  speak(`Next movement: ${exerciseName}. ${instruction}`, locale);
}

export function speakRestStart({ locale, nextExerciseName }: RestSpeakOptions) {
  if (locale === 'fr') {
    speak(
      nextExerciseName
        ? `Repos. Respirez doucement. Prochain mouvement : ${nextExerciseName}.`
        : 'Repos. Respirez doucement.',
      locale,
    );
    return;
  }

  if (locale === 'ja') {
    speak(
      nextExerciseName
        ? `休憩です。ゆっくり呼吸しましょう。次は ${nextExerciseName} です。`
        : '休憩です。ゆっくり呼吸しましょう。',
      locale,
    );
    return;
  }

  speak(
    nextExerciseName
      ? `Rest. Breathe gently. Next movement: ${nextExerciseName}.`
      : 'Rest. Breathe gently.',
    locale,
  );
}

export function speakWorkoutComplete({ locale }: SpeakOptions) {
  if (locale === 'fr') {
    speak('Bravo. Votre séance est terminée.', locale);
    return;
  }

  if (locale === 'ja') {
    speak('よくできました。運動が完了しました。', locale);
    return;
  }

  speak('Well done. Your session is complete.', locale);
}
