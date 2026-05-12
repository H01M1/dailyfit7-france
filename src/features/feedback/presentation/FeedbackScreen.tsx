import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockAuth } from '../../auth/application/MockAuthProvider';
import { submitFeedbackLocally } from '../application/mockFeedbackService';
import type { FeedbackSubmission, FeedbackType } from '../domain/feedback';
import { submitFeedbackToSupabase } from '../infrastructure/supabaseFeedbackService';

type Props = NativeStackScreenProps<RootStackParamList, 'Feedback'>;

const feedbackTypes: Array<{ value: FeedbackType; labels: Record<Locale, string> }> = [
  { value: 'suggestion', labels: { fr: 'Suggestion', en: 'Suggestion', ja: '要望' } },
  { value: 'technicalIssue', labels: { fr: 'Problème technique', en: 'Technical issue', ja: '不具合' } },
  { value: 'usabilityDifficulty', labels: { fr: 'Difficulté d’utilisation', en: 'Usability difficulty', ja: '使いにくいところ' } },
  { value: 'other', labels: { fr: 'Autre', en: 'Other', ja: 'その他' } },
];

function screenCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      contact: 'DailyFit7 peut me contacter à propos de ce retour',
      email: 'Votre email optionnel',
      emailError: 'Veuillez entrer une adresse email valide, ou laisser le champ vide.',
      message: 'Votre message',
      messageError: 'Veuillez écrire au moins quelques mots.',
      privacy: 'N’indiquez pas d’informations médicales sensibles.',
      submit: 'Envoyer un commentaire',
      success: 'Merci. Votre retour nous aide à améliorer DailyFit7.',
      title: 'Aide et retour',
    };
  }

  if (locale === 'ja') {
    return {
      contact: 'この内容について連絡を受けてもよい',
      email: 'メールアドレス 任意',
      emailError: '有効なメールアドレスを入力するか、空欄にしてください。',
      message: '内容',
      messageError: 'もう少しだけ入力してください。',
      privacy: '病気などの個人情報はできるだけ書かないでください。',
      submit: '意見を送る',
      success: 'ありがとうございます。改善の参考にします。',
      title: 'ヘルプ・フィードバック',
    };
  }

  return {
    contact: 'DailyFit7 may contact me about this feedback',
    email: 'Optional email',
    emailError: 'Please enter a valid email address, or leave it empty.',
    message: 'Your message',
    messageError: 'Please write a few words.',
    privacy: 'Please do not include sensitive medical information.',
    submit: 'Send feedback',
    success: 'Thank you. Your feedback helps us improve DailyFit7.',
    title: 'Help and feedback',
  };
}

function isValidEmail(value: string) {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function createFeedbackId() {
  return `feedback_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function FeedbackScreen({ navigation }: Props) {
  const { locale } = useI18n();
  const { user } = useMockAuth();
  const copy = screenCopy(locale);
  const [type, setType] = useState<FeedbackType>('suggestion');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [consentToContact, setConsentToContact] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (Array.from(message.trim()).length < 3) {
      setError(copy.messageError);
      return;
    }

    if (!isValidEmail(email)) {
      setError(copy.emailError);
      return;
    }

    const submission: FeedbackSubmission = {
      consentToContact,
      createdAt: new Date().toISOString(),
      email: email.trim() || undefined,
      deviceInfo: Platform.OS,
      id: createFeedbackId(),
      language: locale,
      message: message.trim(),
      status: 'new',
      type,
      userId: user?.id,
    };

    try {
      await submitFeedbackToSupabase(submission);
    } catch {
      submitFeedbackLocally(submission);
    }

    setError('');
    setMessage('');
    setEmail('');
    setConsentToContact(false);
    setType('suggestion');
    Alert.alert(copy.success);
  }

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{copy.title}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.optionGroup}>
          {feedbackTypes.map((item) => {
            const selected = item.value === type;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={item.value}
                onPress={() => setType(item.value)}
                style={({ pressed }) => [styles.optionButton, selected && styles.optionButtonSelected, pressed && styles.pressed]}
              >
                <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{item.labels[locale]}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>{copy.message}</Text>
        <TextInput
          accessibilityLabel={copy.message}
          multiline
          onChangeText={setMessage}
          placeholder={copy.message}
          placeholderTextColor={appTheme.colors.mutedText}
          style={styles.messageInput}
          textAlignVertical="top"
          value={message}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>{copy.email}</Text>
        <TextInput
          accessibilityLabel={copy.email}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder={copy.email}
          placeholderTextColor={appTheme.colors.mutedText}
          style={styles.input}
          value={email}
        />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consentToContact }}
          onPress={() => setConsentToContact((current) => !current)}
          style={({ pressed }) => [styles.checkboxRow, pressed && styles.pressed]}
        >
          <View style={[styles.checkbox, consentToContact && styles.checkboxChecked]}>
            <Text style={styles.checkboxMark}>{consentToContact ? '✓' : ''}</Text>
          </View>
          <Text style={styles.checkboxLabel}>{copy.contact}</Text>
        </Pressable>
      </View>

      <View style={styles.privacyBox}>
        <Text style={styles.privacyText}>{copy.privacy}</Text>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <PrimaryButton label={copy.submit} onPress={() => void handleSubmit()} />
      <SecondaryButton
        label={locale === 'fr' ? 'Retour' : locale === 'ja' ? '戻る' : 'Back'}
        onPress={() => navigation.goBack()}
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
    padding: appTheme.spacing.lg,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  section: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  optionGroup: {
    gap: appTheme.spacing.sm,
  },
  optionButton: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 58,
    paddingHorizontal: appTheme.spacing.md,
  },
  optionButtonSelected: {
    backgroundColor: appTheme.colors.accent,
    borderColor: appTheme.colors.primaryStrong,
  },
  optionLabel: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  optionLabelSelected: {
    color: appTheme.colors.primaryStrong,
  },
  label: {
    color: appTheme.colors.text,
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 25,
  },
  input: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.text,
    fontSize: 20,
    minHeight: 62,
    paddingHorizontal: appTheme.spacing.md,
  },
  messageInput: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.text,
    fontSize: 20,
    minHeight: 168,
    padding: appTheme.spacing.md,
  },
  checkboxRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: appTheme.spacing.md,
    minHeight: 58,
  },
  checkbox: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
  checkboxChecked: {
    backgroundColor: appTheme.colors.accent,
    borderColor: appTheme.colors.primaryStrong,
  },
  checkboxMark: {
    color: appTheme.colors.primaryStrong,
    fontSize: 22,
    fontWeight: '900',
  },
  checkboxLabel: {
    color: appTheme.colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 24,
  },
  privacyBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    padding: appTheme.spacing.md,
  },
  privacyText: {
    color: appTheme.colors.text,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
  },
  error: {
    color: appTheme.colors.warning,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 25,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
});
