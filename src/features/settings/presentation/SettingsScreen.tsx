import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { ENABLE_DEVELOPER_JAPANESE } from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PlaceholderPanel } from '../../../shared/ui/PlaceholderPanel';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockAuth } from '../../auth/application/MockAuthProvider';
import { useProAccess } from '../../subscriptions/application/useProAccess';
import { getCompareFreeProLabel } from '../../subscriptions/presentation/FreeProComparison';
import { getEnabledBgmTracks } from '../../workouts/audio/bgmTracks';
import { useVoiceGuidance } from '../../workouts/application/VoiceGuidanceProvider';
import { testBgm } from '../../workouts/services/bgmService';

type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

function onOffLabel(enabled: boolean, locale: Locale) {
  if (enabled) {
    if (locale === 'fr') return 'Activé';
    if (locale === 'ja') return 'オン';
    return 'On';
  }
  if (locale === 'fr') return 'Désactivé';
  if (locale === 'ja') return 'オフ';
  return 'Off';
}

function text(locale: Locale) {
  return {
    audioCredits: locale === 'fr' ? 'Crédits audio' : locale === 'ja' ? '音楽クレジット' : 'Audio credits',
    backgroundMusic: locale === 'fr' ? 'Musique de fond' : locale === 'ja' ? 'BGM' : 'Background music',
    developerNotice:
      locale === 'ja'
        ? '日本語表示は開発確認用です。本番公開前に無効化してください。'
        : '',
    feedbackAction: locale === 'fr' ? 'Envoyer un commentaire' : locale === 'ja' ? '意見を送る' : 'Send feedback',
    feedbackTitle: locale === 'fr' ? 'Aide et retour' : locale === 'ja' ? 'ヘルプ・フィードバック' : 'Help and feedback',
    legalData: locale === 'fr' ? 'Données et confidentialité' : locale === 'ja' ? 'データとプライバシー' : 'Data & Privacy',
    legalDescription:
      locale === 'fr'
        ? 'Textes provisoires à revoir avant publication.'
        : locale === 'ja'
          ? '公開前に最終確認が必要な仮の内容です。'
          : 'Placeholder documents for final review before release.',
    legalPrivacy: locale === 'fr' ? 'Politique de confidentialité' : locale === 'ja' ? 'プライバシーポリシー' : 'Privacy Policy',
    legalTerms: locale === 'fr' ? 'Conditions d’utilisation' : locale === 'ja' ? '利用規約' : 'Terms of Use',
    legalTitle: locale === 'fr' ? 'Confidentialité et conditions' : locale === 'ja' ? 'プライバシーと規約' : 'Privacy and terms',
    proHub: 'Pro Hub',
    musicAccess:
      locale === 'fr'
        ? 'Gratuit : 1 piste. Pro : 5 pistes calmes.'
        : locale === 'ja'
          ? '無料：1曲。Pro：落ち着いた5曲。'
          : 'Free: 1 track. Pro: 5 calm tracks.',
    signOut: locale === 'fr' ? 'Se déconnecter' : locale === 'ja' ? 'ログアウト' : 'Sign out',
    testMusic: locale === 'fr' ? 'Tester la musique' : locale === 'ja' ? 'BGMテスト' : 'Test music',
    voiceGuidance: locale === 'fr' ? 'Guidage vocal' : locale === 'ja' ? '音声ガイド' : 'Voice guidance',
  };
}

export function SettingsScreen() {
  const navigation = useNavigation<RootNavigation>();
  const { locale, setLocale, t } = useI18n();
  const labels = text(locale);
  const { signOut } = useMockAuth();
  const { bgmLibraryAccess, isPro } = useProAccess();
  const { isBgmEnabled, isVoiceGuidanceEnabled, toggleBgm, toggleVoiceGuidance } = useVoiceGuidance();
  const enabledBgmTracks = getEnabledBgmTracks();

  const languageOptions: Array<{ label: string; value: Locale }> = [
    { label: t('settings.french'), value: 'fr' },
    { label: t('settings.english'), value: 'en' },
  ];

  if (ENABLE_DEVELOPER_JAPANESE) {
    languageOptions.push({ label: '日本語（開発確認用）', value: 'ja' });
  }

  return (
    <AppScreen>
      <PlaceholderPanel title={t('settings.title')} description={t('settings.description')} />
      {locale === 'ja' ? (
        <View style={styles.developerNotice}>
          <Text style={styles.developerNoticeText}>{labels.developerNotice}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        <View style={styles.segmentedControl}>
          {languageOptions.map((option) => {
            const selected = option.value === locale;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected }}
                key={option.value}
                onPress={() => setLocale(option.value)}
                style={[styles.languageButton, selected && styles.languageButtonSelected]}
              >
                <Text style={[styles.languageLabel, selected && styles.languageLabelSelected]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{labels.feedbackTitle}</Text>
        <PrimaryButton label={labels.feedbackAction} onPress={() => navigation.navigate('Feedback')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{labels.voiceGuidance}</Text>
        <ToggleButton enabled={isVoiceGuidanceEnabled} locale={locale} onPress={toggleVoiceGuidance} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{labels.backgroundMusic}</Text>
        <Text style={styles.statusText}>{labels.musicAccess}</Text>
        <ToggleButton
          enabled={isBgmEnabled}
          locale={locale}
          onPress={toggleBgm}
        />
        <PrimaryButton label={labels.testMusic} onPress={() => void testBgm({ libraryAccess: bgmLibraryAccess })} />
      </View>

      {enabledBgmTracks.length > 0 ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{labels.audioCredits}</Text>
          {enabledBgmTracks.map((track) => (
            <View key={track.id} style={styles.creditRow}>
              <Text style={styles.creditTitle}>Music: {track.title} — {track.creator}</Text>
              <Text style={styles.statusText}>{track.sourceName}</Text>
              <Text style={styles.statusText}>{track.licenseNote}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('subscriptions.status')}</Text>
        <Text style={styles.statusText}>{isPro ? t('subscriptions.proStatus') : t('subscriptions.freeStatus')}</Text>
        <PrimaryButton label={labels.proHub} onPress={() => navigation.navigate('ProHub')} />
        <PrimaryButton label={t('subscriptions.viewPlans')} onPress={() => navigation.navigate('Paywall')} />
        <PrimaryButton label={getCompareFreeProLabel(locale)} onPress={() => navigation.navigate('Paywall')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.adPreferences')}</Text>
        <Text style={styles.statusText}>{t('settings.adPreferencesDescription')}</Text>
        <PrimaryButton label={t('settings.adPreferences')} onPress={() => navigation.navigate('AdPreferences')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{labels.legalTitle}</Text>
        <Text style={styles.statusText}>{labels.legalDescription}</Text>
        <PrimaryButton label={labels.legalPrivacy} onPress={() => navigation.navigate('PrivacyPolicy')} />
        <PrimaryButton label={labels.legalTerms} onPress={() => navigation.navigate('Terms')} />
        <PrimaryButton label={labels.legalData} onPress={() => navigation.navigate('DataPrivacy')} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.account')}</Text>
        <Text style={styles.statusText}>{t('settings.accountDescription')}</Text>
        <PrimaryButton label={t('settings.deleteAccount')} onPress={() => navigation.navigate('AccountDeletion')} />
        <PrimaryButton label={labels.signOut} onPress={() => void signOut()} />
      </View>
    </AppScreen>
  );
}

function ToggleButton({ enabled, locale, onPress }: { enabled: boolean; locale: Locale; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: enabled }}
      onPress={onPress}
      style={[styles.toggleButton, enabled && styles.toggleButtonActive]}
    >
      <Text style={[styles.toggleLabel, enabled && styles.toggleLabelActive]}>{onOffLabel(enabled, locale)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  segmentedControl: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.md,
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.sm,
  },
  languageButton: {
    alignItems: 'center',
    borderRadius: appTheme.radius.sm,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
  },
  languageButtonSelected: {
    backgroundColor: appTheme.colors.surface,
  },
  languageLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 17,
    fontWeight: '700',
  },
  languageLabelSelected: {
    color: appTheme.colors.primaryStrong,
  },
  statusText: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
  },
  toggleButton: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: appTheme.spacing.md,
  },
  toggleButtonActive: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
  },
  toggleLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  toggleLabelActive: {
    color: appTheme.colors.primaryStrong,
  },
  developerNotice: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    padding: appTheme.spacing.md,
  },
  developerNoticeText: {
    color: appTheme.colors.text,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 23,
  },
  creditRow: {
    borderTopColor: appTheme.colors.border,
    borderTopWidth: 1,
    gap: appTheme.spacing.xs,
    paddingTop: appTheme.spacing.sm,
  },
  creditTitle: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
});
