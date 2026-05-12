import { Camera } from 'expo-camera';
import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { ENABLE_CAMERA_BONUS } from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useCameraBonus } from '../application/CameraBonusProvider';

type Props = NativeStackScreenProps<RootStackParamList, 'CameraConsent'>;

function copy(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return {
      accept: 'Accepter',
      lines: [
        'La caméra est utilisée uniquement pour vérifier votre posture.',
        'Les images ne sont pas enregistrées.',
        'Vous pouvez utiliser DailyFit7 sans caméra.',
      ],
      notNow: 'Plus tard',
      title: 'Bonus caméra',
    };
  }

  if (locale === 'ja') {
    return {
      accept: '同意する',
      lines: [
        'カメラは姿勢確認のためだけに使います。',
        '画像や動画は保存しません。',
        'カメラなしでもDailyFit7を使えます。',
      ],
      notNow: '後で',
      title: 'カメラボーナス',
    };
  }

  return {
    accept: 'Accept',
    lines: [
      'The camera is used only to check your posture.',
      'Images are not saved.',
      'You can use DailyFit7 without the camera.',
    ],
    notNow: 'Not now',
    title: 'Camera bonus',
  };
}

export function CameraConsentScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { acceptCameraConsent, setCameraBonusEnabled } = useCameraBonus();
  const screenCopy = copy(locale);

  const acceptConsent = async () => {
    if (!ENABLE_CAMERA_BONUS) {
      navigation.goBack();
      return;
    }

    acceptCameraConsent();
    await Camera.requestCameraPermissionsAsync();
    navigation.goBack();
  };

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

  return (
    <AppScreen contentStyle={styles.content}>
      <View style={styles.panel}>
        <Text style={styles.title}>{screenCopy.title}</Text>
        {screenCopy.lines.map((line) => (
          <Text key={line} style={styles.text}>
            {line}
          </Text>
        ))}
        <PrimaryButton label={screenCopy.accept} onPress={() => void acceptConsent()} />
        <SecondaryButton
          label={screenCopy.notNow}
          onPress={() => {
            setCameraBonusEnabled(false);
            navigation.goBack();
          }}
        />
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
  text: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
    textAlign: 'center',
  },
});
