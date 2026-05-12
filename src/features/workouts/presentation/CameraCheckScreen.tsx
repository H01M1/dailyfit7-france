import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { ENABLE_CAMERA_BONUS } from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import {
  MAX_CAMERA_BONUS_PER_WORKOUT,
  useCameraBonus,
} from '../application/CameraBonusProvider';
import { getWorkoutById, getWorkoutTitle } from '../application/workoutSelectors';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraCheck'>;

function copy(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return {
      bonusIncluded: 'Le bonus caméra est inclus avec Pro.',
      check: 'Vérifier ma posture',
      conditions: [
        'Votre corps est bien visible',
        'Vous bougez lentement',
        'Vous restez stable et sans douleur',
      ],
      maxFeedback: 'Bonus maximum atteint pour cette séance.',
      notNow: 'Plus tard',
      permissionDenied: 'Autorisez la caméra pour utiliser le bonus caméra.',
      privacy: 'Les images ne sont ni enregistrées ni envoyées.',
      progress: 'Bonus caméra',
      requestPermission: 'Autoriser la caméra',
      successFeedback: 'Bien. Bonus +1',
      safety: 'Arrêtez si vous ressentez une douleur ou un vertige.',
      title: 'Vérification douce de la posture',
      viewPlans: 'Voir Pro',
    };
  }

  if (locale === 'ja') {
    return {
      bonusIncluded: 'カメラボーナスはPro機能です。',
      check: '姿勢を確認',
      conditions: ['体が画面に入っている', 'ゆっくり動いている', '安定して痛みがない'],
      maxFeedback: 'この運動の最大ボーナスに達しました。',
      notNow: '後で',
      permissionDenied: 'カメラボーナスを使うにはカメラを許可してください。',
      privacy: '画像や動画は保存・送信されません。',
      progress: 'カメラボーナス',
      requestPermission: 'カメラを許可',
      successFeedback: 'よい姿勢です。ボーナス +1',
      safety: '痛みやめまいがあれば中止してください。',
      title: 'やさしい姿勢チェック',
      viewPlans: 'Proを見る',
    };
  }

  return {
    bonusIncluded: 'Camera bonus is included with Pro.',
    check: 'Check my posture',
    conditions: [
      'Your body is clearly visible',
      'You move slowly',
      'You stay stable and pain-free',
    ],
    maxFeedback: 'Maximum bonus reached for this session.',
    notNow: 'Not now',
    permissionDenied: 'Allow camera access to use camera bonus.',
    privacy: 'Images are not saved or sent.',
    progress: 'Camera bonus',
    requestPermission: 'Allow camera',
    successFeedback: 'Good. Bonus +1',
    safety: 'Stop if you feel pain or dizziness.',
    title: 'Gentle posture check',
    viewPlans: 'View Pro',
  };
}

export function CameraCheckScreen({ navigation, route }: Props) {
  const { locale } = useI18n();
  const { isPro } = useProAccess();
  const [permission, requestPermission] = useCameraPermissions();
  const { awardCameraBonus, getWorkoutCameraBonus, hasAcceptedCameraConsent } = useCameraBonus();
  const [feedback, setFeedback] = useState<string | null>(null);
  const workout = getWorkoutById(route.params.workoutId);
  const screenCopy = copy(locale);
  const workoutBonus = getWorkoutCameraBonus(route.params.workoutId);
  const canUseCameraBonus = ENABLE_CAMERA_BONUS && hasAcceptedCameraConsent && isPro;
  const permissionGranted = permission?.granted === true;

  if (!ENABLE_CAMERA_BONUS) {
    return (
      <AppScreen contentStyle={styles.content}>
        <View style={styles.panel}>
          <Text style={styles.title}>{screenCopy.title}</Text>
          <SecondaryButton label={screenCopy.notNow} onPress={() => navigation.goBack()} />
        </View>
      </AppScreen>
    );
  }

  if (!canUseCameraBonus) {
    return (
      <AppScreen contentStyle={styles.content}>
        <View style={styles.panel}>
          <Text style={styles.title}>{screenCopy.title}</Text>
          <Text style={styles.text}>{screenCopy.bonusIncluded}</Text>
          <PrimaryButton
            label={screenCopy.viewPlans}
            onPress={() => navigation.navigate('Paywall', { workoutId: route.params.workoutId })}
          />
          <SecondaryButton label={screenCopy.notNow} onPress={() => navigation.goBack()} />
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View style={styles.panel}>
        <Text style={styles.title}>{screenCopy.title}</Text>
        {workout ? <Text style={styles.workoutName}>{getWorkoutTitle(workout, locale)}</Text> : null}

        {permissionGranted ? (
          <CameraView facing="front" style={styles.cameraPreview} />
        ) : (
          <View style={styles.cameraFallback}>
            <Text style={styles.text}>{screenCopy.permissionDenied}</Text>
            <PrimaryButton label={screenCopy.requestPermission} onPress={() => void requestPermission()} />
            <SecondaryButton label={screenCopy.notNow} onPress={() => navigation.goBack()} />
          </View>
        )}

        <View style={styles.checklist}>
          {screenCopy.conditions.map((condition) => (
            <View key={condition} style={styles.checkRow}>
              <Text style={styles.checkIcon}>✓</Text>
              <Text style={styles.checkText}>{condition}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.progressText}>
          {screenCopy.progress}: {workoutBonus}/{MAX_CAMERA_BONUS_PER_WORKOUT}
        </Text>

        {permissionGranted ? (
          <PrimaryButton
            label={screenCopy.check}
            onPress={() => {
              if (workoutBonus >= MAX_CAMERA_BONUS_PER_WORKOUT) {
                setFeedback(screenCopy.maxFeedback);
                return;
              }

              // TODO: Replace this manual success with on-device pose detection,
              // exercise-specific success rules, and a privacy review before production.
              const result = awardCameraBonus(route.params.workoutId);
              setFeedback(result.pointsAwarded > 0 ? screenCopy.successFeedback : screenCopy.maxFeedback);
            }}
          />
        ) : null}
        {feedback ? <Text style={styles.feedback}>{feedback}</Text> : null}
        <Text style={styles.privacyText}>{screenCopy.privacy}</Text>
        <Text style={styles.safetyText}>{screenCopy.safety}</Text>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
  },
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
    textAlign: 'center',
  },
  workoutName: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  text: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
    textAlign: 'center',
  },
  cameraPreview: {
    aspectRatio: 3 / 4,
    borderRadius: appTheme.radius.md,
    overflow: 'hidden',
    width: '100%',
  },
  cameraFallback: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.md,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.md,
  },
  checklist: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.md,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.md,
  },
  checkRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
  checkIcon: {
    color: appTheme.colors.primaryStrong,
    fontSize: 22,
    fontWeight: '900',
    width: 28,
  },
  checkText: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
  },
  progressText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '900',
    textAlign: 'center',
  },
  feedback: {
    color: appTheme.colors.success,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
  },
  privacyText: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    textAlign: 'center',
  },
  safetyText: {
    color: appTheme.colors.warning,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
    textAlign: 'center',
  },
});
