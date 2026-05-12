import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockProfile } from '../application/MockProfileProvider';
import type {
  PreferredDailyTime,
  ProfileComfortLevel,
  ProfileGoal,
  ProfileMobilityLevel,
  ProfileSex,
  UserProfile,
} from '../domain/profile';
import { BmiOverviewCard } from './BmiOverviewCard';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileSetup' | 'EditProfile'> & {
  isEditing?: boolean;
  onComplete?: () => void;
};

type Option<T extends string> = {
  value: T;
  labelFr: string;
  labelEn: string;
  labelJa: string;
};

const sexOptions: Option<ProfileSex>[] = [
  { value: 'female', labelFr: 'Femme', labelEn: 'Female', labelJa: '女性' },
  { value: 'male', labelFr: 'Homme', labelEn: 'Male', labelJa: '男性' },
  { value: 'other', labelFr: 'Autre', labelEn: 'Other', labelJa: 'その他' },
  { value: 'preferNot', labelFr: 'Préfère ne pas répondre', labelEn: 'Prefer not to say', labelJa: '回答しない' },
];

const goalOptions: Option<ProfileGoal>[] = [
  { value: 'generalHealth', labelFr: 'Santé générale', labelEn: 'General health', labelJa: '健康維持' },
  { value: 'flexibility', labelFr: 'Souplesse', labelEn: 'Flexibility', labelJa: '柔軟性' },
  { value: 'balance', labelFr: 'Équilibre', labelEn: 'Balance', labelJa: 'バランス' },
  { value: 'strength', labelFr: 'Force', labelEn: 'Strength', labelJa: '筋力' },
  { value: 'weightLoss', labelFr: 'Perte de poids', labelEn: 'Weight loss', labelJa: '体重管理' },
];

const comfortOptions: Option<ProfileComfortLevel>[] = [
  { value: 'veryGentle', labelFr: 'Très doux', labelEn: 'Very gentle', labelJa: 'とてもやさしい' },
  { value: 'gentle', labelFr: 'Doux', labelEn: 'Gentle', labelJa: 'やさしい' },
  { value: 'moderate', labelFr: 'Modéré', labelEn: 'Moderate', labelJa: 'ふつう' },
];

const mobilityOptions: Option<ProfileMobilityLevel>[] = [
  { value: 'mostlySeated', labelFr: 'Assis principalement', labelEn: 'Mostly seated', labelJa: '主に座って行う' },
  { value: 'standingWithChair', labelFr: 'Debout avec chaise', labelEn: 'Standing with chair', labelJa: '椅子を使って立つ' },
  { value: 'standingNoSupport', labelFr: 'Debout sans aide', labelEn: 'Standing without support', labelJa: '支えなしで立つ' },
];

const timeOptions: Option<PreferredDailyTime>[] = [
  { value: 'morning', labelFr: 'Matin', labelEn: 'Morning', labelJa: '朝' },
  { value: 'afternoon', labelFr: 'Après-midi', labelEn: 'Afternoon', labelJa: '午後' },
  { value: 'evening', labelFr: 'Soir', labelEn: 'Evening', labelJa: '夜' },
  { value: 'noPreference', labelFr: 'Pas de préférence', labelEn: 'No preference', labelJa: '希望なし' },
];

const totalSetupSteps = 9;

function labelFor<T extends string>(option: Option<T>, locale: Locale) {
  if (locale === 'fr') return option.labelFr;
  if (locale === 'ja') return option.labelJa;
  return option.labelEn;
}

function labelForValue<T extends string>(options: Option<T>[], value: T | null, locale: Locale) {
  const option = options.find((item) => item.value === value);
  if (option) return labelFor(option, locale);
  if (locale === 'fr') return 'Non renseigné';
  if (locale === 'ja') return '未入力';
  return 'Not provided';
}

function parseOptionalNumber(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed.replace(',', '.'));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function copy(locale: Locale) {
  return {
    age: locale === 'fr' ? 'Âge' : locale === 'ja' ? '年齢' : 'Age',
    back: locale === 'fr' ? 'Retour' : locale === 'ja' ? '戻る' : 'Back',
    cancel: locale === 'fr' ? 'Annuler' : locale === 'ja' ? 'キャンセル' : 'Cancel',
    comfort: locale === 'fr' ? 'Confort' : locale === 'ja' ? '快適さ' : 'Comfort',
    continue: locale === 'fr' ? 'Continuer' : locale === 'ja' ? '続ける' : 'Continue',
    editTitle: locale === 'fr' ? 'Modifier mon profil' : locale === 'ja' ? 'プロフィールを編集' : 'Edit my profile',
    finish: locale === 'fr' ? 'Terminer' : locale === 'ja' ? '完了' : 'Finish',
    goal: locale === 'fr' ? 'Objectif' : locale === 'ja' ? '目標' : 'Goal',
    height: locale === 'fr' ? 'Taille' : locale === 'ja' ? '身長' : 'Height',
    mobility: locale === 'fr' ? 'Mobilité' : locale === 'ja' ? '動きやすさ' : 'Mobility',
    notProvided: locale === 'fr' ? 'Non renseigné' : locale === 'ja' ? '未入力' : 'Not provided',
    save: locale === 'fr' ? 'Enregistrer' : locale === 'ja' ? '保存' : 'Save',
    sex: locale === 'fr' ? 'Sexe' : locale === 'ja' ? '性別' : 'Sex',
    time: locale === 'fr' ? 'Moment préféré' : locale === 'ja' ? '希望時間' : 'Preferred time',
    weight: locale === 'fr' ? 'Poids' : locale === 'ja' ? '体重' : 'Weight',
  };
}

export function ProfileSetupScreen({ isEditing = false, navigation, onComplete }: Props) {
  const { locale } = useI18n();
  const { profile, saveProfile } = useMockProfile();
  const labels = copy(locale);
  const [stepIndex, setStepIndex] = useState(0);
  const [age, setAge] = useState(profile?.age ? String(profile.age) : '');
  const [weight, setWeight] = useState(profile?.weightKg ? String(profile.weightKg) : '');
  const [height, setHeight] = useState(profile?.heightCm ? String(profile.heightCm) : '');
  const [sex, setSex] = useState<ProfileSex | null>(profile?.sex ?? null);
  const [goal, setGoal] = useState<ProfileGoal | null>(profile?.goal ?? null);
  const [comfortLevel, setComfortLevel] = useState<ProfileComfortLevel | null>(profile?.comfortLevel ?? null);
  const [mobilityLevel, setMobilityLevel] = useState<ProfileMobilityLevel | null>(profile?.mobilityLevel ?? null);
  const [preferredDailyTime, setPreferredDailyTime] = useState<PreferredDailyTime | null>(profile?.preferredDailyTime ?? null);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  function errorText(type: 'age' | 'weight' | 'height' | 'missing') {
    const messages = {
      age: {
        fr: 'Veuillez entrer un âge valide, ou laisser le champ vide.',
        en: 'Please enter a valid age, or leave it empty.',
        ja: '有効な年齢を入力するか、空欄にしてください。',
      },
      height: {
        fr: 'Veuillez entrer une taille valide en cm, ou laisser le champ vide.',
        en: 'Please enter a valid height in cm, or leave it empty.',
        ja: '有効な身長をcmで入力するか、空欄にしてください。',
      },
      missing: {
        fr: 'Veuillez choisir une option dans chaque section.',
        en: 'Please choose one option in each section.',
        ja: '各項目で1つ選んでください。',
      },
      weight: {
        fr: 'Veuillez entrer un poids valide en kg, ou laisser le champ vide.',
        en: 'Please enter a valid weight in kg, or leave it empty.',
        ja: '有効な体重をkgで入力するか、空欄にしてください。',
      },
    };
    return messages[type][locale];
  }

  function buildProfile(): UserProfile | null {
    const parsedAge = parseOptionalNumber(age);
    const parsedWeight = parseOptionalNumber(weight);
    const parsedHeight = parseOptionalNumber(height);

    if (Number.isNaN(parsedAge) || (parsedAge !== null && (parsedAge < 18 || parsedAge > 110))) {
      setError(errorText('age'));
      return null;
    }
    if (Number.isNaN(parsedWeight) || (parsedWeight !== null && (parsedWeight < 30 || parsedWeight > 250))) {
      setError(errorText('weight'));
      return null;
    }
    if (Number.isNaN(parsedHeight) || (parsedHeight !== null && (parsedHeight < 100 || parsedHeight > 230))) {
      setError(errorText('height'));
      return null;
    }
    if (!sex || !goal || !comfortLevel || !mobilityLevel || !preferredDailyTime) {
      setError(errorText('missing'));
      return null;
    }

    setError('');
    return {
      age: parsedAge === null ? null : Math.round(parsedAge),
      comfortLevel,
      goal,
      heightCm: parsedHeight === null ? null : Math.round(parsedHeight),
      mobilityLevel,
      preferredDailyTime,
      sex,
      weightKg: parsedWeight === null ? null : Math.round(parsedWeight),
    };
  }

  function saveErrorText() {
    if (locale === 'fr') return 'Le profil est enregistré sur cet appareil. La synchronisation réessaiera plus tard.';
    if (locale === 'ja') return 'プロフィールはこの端末に保存されました。同期はあとで再試行されます。';
    return 'Profile saved on this device. Sync will try again later.';
  }

  async function saveEditingProfile() {
    const nextProfile = buildProfile();
    if (!nextProfile) return;
    setIsSaving(true);
    const result = await saveProfile(nextProfile);
    setIsSaving(false);
    if (!result.savedRemotely) {
      setError(saveErrorText());
    }
    Alert.alert(locale === 'fr' ? 'Vos informations ont été mises à jour.' : locale === 'ja' ? '情報を更新しました。' : 'Your information has been updated.');
    navigation.goBack();
  }

  async function finishInitialSetup() {
    const nextProfile = buildProfile();
    if (!nextProfile) return;
    setIsSaving(true);
    await saveProfile(nextProfile);
    setIsSaving(false);
    onComplete?.();
  }

  function validateCurrentStep() {
    const parsedAge = parseOptionalNumber(age);
    const parsedWeight = parseOptionalNumber(weight);
    const parsedHeight = parseOptionalNumber(height);
    if (stepIndex === 0 && (Number.isNaN(parsedAge) || (parsedAge !== null && (parsedAge < 18 || parsedAge > 110)))) return errorText('age');
    if (stepIndex === 2 && (Number.isNaN(parsedWeight) || (parsedWeight !== null && (parsedWeight < 30 || parsedWeight > 250)))) return errorText('weight');
    if (stepIndex === 3 && (Number.isNaN(parsedHeight) || (parsedHeight !== null && (parsedHeight < 100 || parsedHeight > 230)))) return errorText('height');
    return '';
  }

  function goNext() {
    const validationError = validateCurrentStep();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    setStepIndex((current) => Math.min(totalSetupSteps - 1, current + 1));
  }

  if (isEditing) {
    return (
      <AppScreen>
        <Header title={labels.editTitle} description={locale === 'fr' ? 'Modifiez vos informations pour garder des séances adaptées à votre confort.' : locale === 'ja' ? '快適さに合わせて情報を更新できます。' : 'Update your information to keep sessions matched to your comfort.'} />
        <NumberField label={labels.age} helper={locale === 'fr' ? 'Optionnel, mais utile' : locale === 'ja' ? '任意ですがおすすめです' : 'Optional, but helpful'} value={age} onChangeText={setAge} placeholder={locale === 'fr' ? 'Exemple : 68' : locale === 'ja' ? '例：68' : 'Example: 68'} keyboardType="number-pad" />
        <OptionSection title={labels.sex} options={sexOptions} selectedValue={sex} onSelect={setSex} locale={locale} />
        <NumberField label={labels.weight} helper={locale === 'fr' ? 'Optionnel, en kg' : locale === 'ja' ? '任意、kgで入力' : 'Optional, in kg'} value={weight} onChangeText={setWeight} placeholder={locale === 'fr' ? 'Exemple : 72' : locale === 'ja' ? '例：72' : 'Example: 72'} keyboardType="decimal-pad" />
        <NumberField label={labels.height} helper={locale === 'fr' ? 'En centimètres' : locale === 'ja' ? 'cmで入力' : 'In centimeters'} value={height} onChangeText={setHeight} placeholder={locale === 'fr' ? 'Ex. 165 cm' : locale === 'ja' ? '例：165 cm' : 'e.g. 165 cm'} keyboardType="number-pad" />
        <OptionSection title={labels.goal} options={goalOptions} selectedValue={goal} onSelect={setGoal} locale={locale} />
        <OptionSection title={labels.comfort} options={comfortOptions} selectedValue={comfortLevel} onSelect={setComfortLevel} locale={locale} />
        <OptionSection title={labels.mobility} options={mobilityOptions} selectedValue={mobilityLevel} onSelect={setMobilityLevel} locale={locale} />
        <OptionSection title={labels.time} options={timeOptions} selectedValue={preferredDailyTime} onSelect={setPreferredDailyTime} locale={locale} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <PrimaryButton label={labels.save} onPress={() => void saveEditingProfile()} />
        <SecondaryButton label={labels.cancel} onPress={() => navigation.goBack()} />
      </AppScreen>
    );
  }

  return (
    <AppScreen contentStyle={styles.stepContent}>
      <Text style={styles.progressText}>
        {locale === 'fr' ? `Étape ${stepIndex + 1} sur ${totalSetupSteps}` : locale === 'ja' ? `${stepIndex + 1}/${totalSetupSteps} ステップ` : `Step ${stepIndex + 1} of ${totalSetupSteps}`}
      </Text>
      {renderStep()}
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.stepActions}>
        <PrimaryButton label={stepIndex === totalSetupSteps - 1 ? labels.finish : labels.continue} onPress={stepIndex === totalSetupSteps - 1 ? () => void finishInitialSetup() : goNext} />
        {stepIndex > 0 ? <SecondaryButton label={labels.back} onPress={() => { setError(''); setStepIndex((current) => Math.max(0, current - 1)); }} /> : null}
      </View>
      <View style={styles.safetyBox}>
        <Text style={styles.safetyText}>
          {locale === 'fr'
            ? 'DailyFit7 propose des exercices de bien-être général. Consultez un professionnel de santé si vous avez un doute.'
            : locale === 'ja'
              ? 'DailyFit7は一般的な健康づくりの運動を提案します。不安がある場合は医療専門家に相談してください。'
              : 'DailyFit7 offers general wellness exercises. Consult a healthcare professional if you have concerns.'}
        </Text>
      </View>
    </AppScreen>
  );

  function renderStep() {
    switch (stepIndex) {
      case 0:
        return <StepPanel title={locale === 'fr' ? 'Quel âge avez-vous ?' : locale === 'ja' ? '年齢を教えてください' : 'How old are you?'} description={locale === 'fr' ? 'Optionnel, mais recommandé.' : locale === 'ja' ? '任意ですがおすすめです。' : 'Optional, but recommended.'}><NumberInput label={labels.age} value={age} onChangeText={setAge} placeholder={locale === 'fr' ? 'Exemple : 68' : locale === 'ja' ? '例：68' : 'Example: 68'} keyboardType="number-pad" /></StepPanel>;
      case 1:
        return <StepPanel title={locale === 'fr' ? 'Comment souhaitez-vous répondre ?' : locale === 'ja' ? 'どのように回答しますか？' : 'How would you like to answer?'}><OptionGroup options={sexOptions} selectedValue={sex} onSelect={setSex} locale={locale} /></StepPanel>;
      case 2:
        return <StepPanel title={locale === 'fr' ? 'Votre poids' : locale === 'ja' ? '体重' : 'Your weight'} description={locale === 'fr' ? 'Optionnel, en kg.' : locale === 'ja' ? '任意、kgで入力。' : 'Optional, in kg.'}><NumberInput label={labels.weight} value={weight} onChangeText={setWeight} placeholder={locale === 'fr' ? 'Exemple : 72' : locale === 'ja' ? '例：72' : 'Example: 72'} keyboardType="decimal-pad" /></StepPanel>;
      case 3:
        return <StepPanel title={locale === 'fr' ? 'Votre taille' : locale === 'ja' ? '身長' : 'Your height'} description={locale === 'fr' ? 'En centimètres' : locale === 'ja' ? 'cmで入力' : 'In centimeters'}><NumberInput label={labels.height} value={height} onChangeText={setHeight} placeholder={locale === 'fr' ? 'Ex. 165 cm' : locale === 'ja' ? '例：165 cm' : 'e.g. 165 cm'} keyboardType="number-pad" /></StepPanel>;
      case 4:
        return <StepPanel title={locale === 'fr' ? 'Votre objectif principal' : locale === 'ja' ? '主な目標' : 'Your main goal'}><OptionGroup options={goalOptions} selectedValue={goal} onSelect={setGoal} locale={locale} /></StepPanel>;
      case 5:
        return <StepPanel title={locale === 'fr' ? 'Votre niveau de confort' : locale === 'ja' ? '快適さのレベル' : 'Your comfort level'}><OptionGroup options={comfortOptions} selectedValue={comfortLevel} onSelect={setComfortLevel} locale={locale} /></StepPanel>;
      case 6:
        return <StepPanel title={locale === 'fr' ? 'Votre mobilité' : locale === 'ja' ? '動きやすさ' : 'Your mobility'}><OptionGroup options={mobilityOptions} selectedValue={mobilityLevel} onSelect={setMobilityLevel} locale={locale} /></StepPanel>;
      case 7:
        return <StepPanel title={locale === 'fr' ? 'Votre moment préféré' : locale === 'ja' ? '希望する時間' : 'Your preferred time'}><OptionGroup options={timeOptions} selectedValue={preferredDailyTime} onSelect={setPreferredDailyTime} locale={locale} /></StepPanel>;
      default: {
        const parsedWeight = parseOptionalNumber(weight);
        const parsedHeight = parseOptionalNumber(height);
        const reviewWeightKg = Number.isNaN(parsedWeight) || parsedWeight === null ? null : Math.round(parsedWeight);
        const reviewHeightCm = Number.isNaN(parsedHeight) || parsedHeight === null ? null : Math.round(parsedHeight);
        return (
          <StepPanel title={locale === 'fr' ? 'Vérifier votre profil' : locale === 'ja' ? 'プロフィール確認' : 'Review your profile'}>
            <BmiOverviewCard heightCm={reviewHeightCm} locale={locale} weightKg={reviewWeightKg} />
            <SummaryRow label={labels.age} value={age.trim() || labels.notProvided} />
            <SummaryRow label={labels.sex} value={labelForValue(sexOptions, sex, locale)} />
            <SummaryRow label={labels.weight} value={weight.trim() ? `${weight.trim()} kg` : labels.notProvided} />
            <SummaryRow label={labels.height} value={height.trim() ? `${height.trim()} cm` : labels.notProvided} />
            <SummaryRow label={labels.goal} value={labelForValue(goalOptions, goal, locale)} />
            <SummaryRow label={labels.comfort} value={labelForValue(comfortOptions, comfortLevel, locale)} />
            <SummaryRow label={labels.mobility} value={labelForValue(mobilityOptions, mobilityLevel, locale)} />
            <SummaryRow label={labels.time} value={labelForValue(timeOptions, preferredDailyTime, locale)} />
          </StepPanel>
        );
      }
    }
  }
}

function Header({ description, title }: { description: string; title: string }) {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

function StepPanel({ children, description, title }: { children: React.ReactNode; description?: string; title: string }) {
  return (
    <View style={styles.stepPanel}>
      <Text style={styles.stepTitle}>{title}</Text>
      {description ? <Text style={styles.stepDescription}>{description}</Text> : null}
      {children}
    </View>
  );
}

function NumberInput({ keyboardType, label, onChangeText, placeholder, value }: { keyboardType: 'number-pad' | 'decimal-pad'; label: string; onChangeText: (value: string) => void; placeholder: string; value: string }) {
  return (
    <TextInput
      accessibilityLabel={label}
      keyboardType={keyboardType}
      maxLength={keyboardType === 'number-pad' ? 3 : 5}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={appTheme.colors.mutedText}
      style={styles.input}
      value={value}
    />
  );
}

function NumberField({ helper, keyboardType, label, onChangeText, placeholder, value }: { helper: string; keyboardType: 'number-pad' | 'decimal-pad'; label: string; onChangeText: (value: string) => void; placeholder: string; value: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{label}</Text>
      <Text style={styles.helper}>{helper}</Text>
      <NumberInput keyboardType={keyboardType} label={label} onChangeText={onChangeText} placeholder={placeholder} value={value} />
    </View>
  );
}

function OptionSection<T extends string>(props: { title: string; options: Option<T>[]; selectedValue: T | null; onSelect: (value: T) => void; locale: Locale }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{props.title}</Text>
      <OptionGroup options={props.options} selectedValue={props.selectedValue} onSelect={props.onSelect} locale={props.locale} />
    </View>
  );
}

function OptionGroup<T extends string>({ locale, onSelect, options, selectedValue }: { options: Option<T>[]; selectedValue: T | null; onSelect: (value: T) => void; locale: Locale }) {
  return (
    <View style={styles.optionGroup}>
      {options.map((option) => {
        const selected = option.value === selectedValue;
        return (
          <Pressable accessibilityRole="button" accessibilityState={{ selected }} key={option.value} onPress={() => onSelect(option.value)} style={({ pressed }) => [styles.optionButton, selected && styles.optionButtonSelected, pressed && styles.pressed]}>
            <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{labelFor(option, locale)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stepContent: { justifyContent: 'center' },
  header: {
    backgroundColor: appTheme.colors.primaryLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  title: { ...appTheme.typography.title, color: appTheme.colors.text },
  description: { ...appTheme.typography.body, color: appTheme.colors.mutedText },
  progressText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
    textAlign: 'center',
  },
  stepPanel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.lg,
    padding: appTheme.spacing.lg,
  },
  stepTitle: { color: appTheme.colors.text, fontSize: 30, fontWeight: '900', lineHeight: 38 },
  stepDescription: { color: appTheme.colors.mutedText, fontSize: 19, lineHeight: 28 },
  section: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: { ...appTheme.typography.header, color: appTheme.colors.text },
  helper: { color: appTheme.colors.mutedText, fontSize: 17, fontWeight: '700', lineHeight: 24 },
  input: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.text,
    fontSize: 24,
    minHeight: 70,
    paddingHorizontal: appTheme.spacing.md,
  },
  optionGroup: { gap: appTheme.spacing.sm },
  optionButton: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 64,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.sm,
  },
  optionButtonSelected: { backgroundColor: appTheme.colors.accent, borderColor: appTheme.colors.primaryStrong },
  pressed: { opacity: 0.85 },
  optionLabel: { color: appTheme.colors.text, flexShrink: 1, fontSize: 20, fontWeight: '800', lineHeight: 27 },
  optionLabelSelected: { color: appTheme.colors.text },
  safetyBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    marginTop: 'auto',
    padding: appTheme.spacing.md,
  },
  safetyText: { color: appTheme.colors.text, fontSize: 17, lineHeight: 25 },
  stepActions: { gap: appTheme.spacing.md },
  summaryRow: {
    borderBottomColor: appTheme.colors.border,
    borderBottomWidth: 1,
    gap: appTheme.spacing.xs,
    paddingVertical: appTheme.spacing.sm,
  },
  summaryLabel: { color: appTheme.colors.mutedText, fontSize: 16, fontWeight: '800', lineHeight: 22 },
  summaryValue: { color: appTheme.colors.text, fontSize: 20, fontWeight: '800', lineHeight: 27 },
  error: {
    color: appTheme.colors.warning,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 26,
    textAlign: 'center',
  },
});
