import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockProfile } from '../../profile/application/MockProfileProvider';
import { useRewards } from '../application/RewardsProvider';
import { calculateBmiValue } from '../domain/rewards';

type Props = NativeStackScreenProps<RootStackParamList, 'WeeklyBodyCheck'>;

function copy(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return {
      title: 'Bilan corporel hebdomadaire',
      description: 'Vérifions doucement vos repères.',
      weight: 'Poids en kg',
      height: 'Taille en cm',
      save: 'Enregistrer',
      skip: 'Plus tard',
      error: 'Veuillez entrer un poids et une taille valides.',
      progress: 'Beau progrès. Votre IMC se rapproche de la zone de poids santé.',
      noBonus: 'Pas de bonus cette fois. Continuez doucement.',
      point: '+1 point',
      ok: 'OK',
    };
  }

  if (locale === 'ja') {
    return {
      title: 'Weekly Body Check',
      description: '体の変化をやさしく確認しましょう。',
      weight: '体重 kg',
      height: '身長 cm',
      save: '保存',
      skip: '後で',
      error: '体重と身長を正しく入力してください。',
      progress: 'よい変化です。BMIが健康的な範囲に近づいています。',
      noBonus: '今回はボーナスなしです。ゆっくり続けましょう。',
      point: '+1 point',
      ok: 'OK',
    };
  }

  return {
    title: 'Weekly Body Check',
    description: 'Let’s gently check your progress.',
    weight: 'Weight kg',
    height: 'Height cm',
    save: 'Save',
    skip: 'Skip for now',
    error: 'Please enter a valid weight and height.',
    progress: 'Nice progress. Your BMI is closer to the healthy range.',
    noBonus: 'No bonus this time. Keep going gently.',
    point: '+1 point',
    ok: 'OK',
  };
}

export function WeeklyBodyCheckScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { profile, saveProfile } = useMockProfile();
  const { recordBodyCheck, skipBodyCheck } = useRewards();
  const labels = copy(locale);
  const [weightText, setWeightText] = useState(profile?.weightKg ? String(profile.weightKg) : '');
  const [heightText, setHeightText] = useState(profile?.heightCm ? String(profile.heightCm) : '');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ bonusPoints: number; improved: boolean } | null>(null);

  const handleSave = async () => {
    const weightKg = Number(weightText.replace(',', '.'));
    const heightCm = Number(heightText.replace(',', '.'));
    const bmi = calculateBmiValue(weightKg, heightCm);

    if (!bmi) {
      setError(labels.error);
      return;
    }

    if (profile) {
      await saveProfile({
        ...profile,
        heightCm,
        weightKg,
      });
    }

    const bodyCheckResult = recordBodyCheck({ heightCm, weightKg });
    setError(null);
    setResult(bodyCheckResult);
  };

  const close = () => navigation.navigate('MainTabs', { screen: 'Profile' });

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{labels.title}</Text>
        <Text style={styles.description}>{labels.description}</Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.label}>{labels.weight}</Text>
        <TextInput
          keyboardType="numeric"
          onChangeText={setWeightText}
          placeholder="70"
          style={styles.input}
          value={weightText}
        />
        <Text style={styles.label}>{labels.height}</Text>
        <TextInput
          keyboardType="numeric"
          onChangeText={setHeightText}
          placeholder="165"
          style={styles.input}
          value={heightText}
        />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>

      {result ? (
        <View style={styles.resultBox}>
          <Text style={styles.resultTitle}>{result.bonusPoints > 0 ? labels.progress : labels.noBonus}</Text>
          {result.bonusPoints > 0 ? <Text style={styles.points}>{labels.point}</Text> : null}
        </View>
      ) : null}

      <PrimaryButton label={result ? labels.ok : labels.save} onPress={result ? close : () => void handleSave()} />
      <SecondaryButton
        label={labels.skip}
        onPress={() => {
          skipBodyCheck();
          navigation.goBack();
        }}
      />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  description: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
  },
  panel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  label: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  input: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.text,
    fontSize: 22,
    fontWeight: '800',
    minHeight: 58,
    paddingHorizontal: appTheme.spacing.md,
  },
  error: {
    color: appTheme.colors.warning,
    fontSize: 17,
    fontWeight: '800',
  },
  resultBox: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  resultTitle: {
    color: appTheme.colors.text,
    fontSize: 21,
    fontWeight: '900',
    lineHeight: 29,
    textAlign: 'center',
  },
  points: {
    color: appTheme.colors.primaryStrong,
    fontSize: 34,
    fontWeight: '900',
    textAlign: 'center',
  },
});
