import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useProgress } from '../../progress/application/ProgressProvider';
import { useRewards } from '../../rewards/application/RewardsProvider';
import { getCurrentMedalName, getNextMedal, medalTiers } from '../../rewards/domain/rewards';
import { useMockProfile } from '../application/MockProfileProvider';
import {
  getPersonalizedGuidance,
  type PersonalizedGuidance,
} from '../application/personalizedGuidance';
import type {
  PreferredDailyTime,
  ProfileComfortLevel,
  ProfileGoal,
  ProfileMobilityLevel,
  ProfileSex,
  UserProfile,
} from '../domain/profile';
import { BmiOverviewCard } from './BmiOverviewCard';

type RootNavigation = NativeStackNavigationProp<RootStackParamList>;

function sexLabel(value: ProfileSex, locale: Locale) {
  const labels: Record<ProfileSex, { fr: string; en: string; ja: string }> = {
    female: { fr: 'Femme', en: 'Female', ja: '女性' },
    male: { fr: 'Homme', en: 'Male', ja: '男性' },
    other: { fr: 'Autre', en: 'Other', ja: 'その他' },
    preferNot: { fr: 'Préfère ne pas répondre', en: 'Prefer not to say', ja: '回答しない' },
    otherPreferNot: { fr: 'Autre / préfère ne pas répondre', en: 'Other / Prefer not to answer', ja: 'その他 / 回答しない' },
  };

  return labels[value][locale];
}

function goalLabel(value: ProfileGoal, locale: Locale) {
  const labels: Record<ProfileGoal, { fr: string; en: string; ja: string }> = {
    weightLoss: { fr: 'Perte de poids', en: 'Weight loss', ja: '体重管理' },
    strength: { fr: 'Force', en: 'Strength', ja: '筋力' },
    generalHealth: { fr: 'Santé générale', en: 'General health', ja: '健康維持' },
    flexibility: { fr: 'Souplesse', en: 'Flexibility', ja: '柔軟性' },
    balance: { fr: 'Équilibre', en: 'Balance', ja: 'バランス' },
  };

  return labels[value][locale];
}

function comfortLabel(value: ProfileComfortLevel, locale: Locale) {
  const labels: Record<ProfileComfortLevel, { fr: string; en: string; ja: string }> = {
    veryGentle: { fr: 'Très doux', en: 'Very gentle', ja: 'とてもやさしい' },
    gentle: { fr: 'Doux', en: 'Gentle', ja: 'やさしい' },
    moderate: { fr: 'Modéré', en: 'Moderate', ja: 'ふつう' },
  };

  return labels[value][locale];
}

function mobilityLabel(value: ProfileMobilityLevel, locale: Locale) {
  const labels: Record<ProfileMobilityLevel, { fr: string; en: string; ja: string }> = {
    mostlySeated: { fr: 'Assis principalement', en: 'Mostly seated', ja: '主に座って行う' },
    standingWithChair: { fr: 'Debout avec chaise', en: 'Standing with chair', ja: '椅子を使って立つ' },
    standingNoSupport: { fr: 'Debout sans aide', en: 'Standing without support', ja: '支えなしで立つ' },
  };

  return labels[value][locale];
}

function timeLabel(value: PreferredDailyTime, locale: Locale) {
  const labels: Record<PreferredDailyTime, { fr: string; en: string; ja: string }> = {
    morning: { fr: 'Matin', en: 'Morning', ja: '朝' },
    afternoon: { fr: 'Après-midi', en: 'Afternoon', ja: '午後' },
    evening: { fr: 'Soir', en: 'Evening', ja: '夜' },
    noPreference: { fr: 'Pas de préférence', en: 'No preference', ja: '希望なし' },
  };

  return labels[value][locale];
}

function optionalText(locale: Locale) {
  if (locale === 'fr') return 'Non renseigné';
  if (locale === 'ja') return '未入力';
  return 'Not provided';
}

export function ProfileScreen() {
  const navigation = useNavigation<RootNavigation>();
  const { locale } = useI18n();
  const { isProfileLoading, profile, profileSyncError } = useMockProfile();
  const { scores } = useProgress();
  const { lastLoginBonus, lastPointAdjustments, rewards } = useRewards();
  const guidance = getPersonalizedGuidance({ locale, profile, scores });

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{locale === 'fr' ? 'Profil' : locale === 'ja' ? 'プロフィール' : 'Profile'}</Text>
        <Text style={styles.description}>
          {locale === 'fr'
            ? 'Vos préférences aident DailyFit7 à rester simple, clair et confortable.'
            : locale === 'ja'
              ? '設定に合わせて、わかりやすく快適な運動にします。'
              : 'Your preferences help DailyFit7 stay simple, clear, and comfortable.'}
        </Text>
      </View>

      {isProfileLoading ? (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            {locale === 'fr' ? 'Chargement du profil...' : locale === 'ja' ? 'プロフィールを読み込み中...' : 'Loading profile...'}
          </Text>
        </View>
      ) : null}

      {profileSyncError ? (
        <View style={styles.noticeBox}>
          <Text style={styles.noticeText}>
            {locale === 'fr'
              ? 'Le profil reste disponible sur cet appareil. La synchronisation réessaiera plus tard.'
              : locale === 'ja'
                ? 'プロフィールはこの端末で利用できます。同期はあとで再試行されます。'
                : 'Profile remains available on this device. Sync will try again later.'}
          </Text>
        </View>
      ) : null}

      {profile ? (
        <>
          <BmiOverviewCard heightCm={profile.heightCm} locale={locale} weightKg={profile.weightKg} />
          <RewardsOverview locale={locale} rewards={rewards} />
          {lastLoginBonus ? (
            <View style={styles.bonusNotice}>
              <Text style={styles.bonusNoticeText}>{bonusMessage(locale, lastLoginBonus.bonusPoints)}</Text>
            </View>
          ) : null}
          {lastPointAdjustments
            .filter((adjustment) => adjustment.points < 0)
            .map((adjustment) => (
              <View key={`${adjustment.reason}-${adjustment.dateKey}`} style={styles.bonusNotice}>
                <Text style={styles.bonusNoticeText}>{adjustmentMessage(locale, adjustment.reason, adjustment.points)}</Text>
              </View>
            ))}
          <View style={styles.panel}>
            <ProfileRow label={locale === 'fr' ? 'Âge' : locale === 'ja' ? '年齢' : 'Age'} value={profile.age ? String(profile.age) : optionalText(locale)} />
            <ProfileRow label={locale === 'fr' ? 'Sexe' : locale === 'ja' ? '性別' : 'Sex'} value={sexLabel(profile.sex, locale)} />
            <ProfileRow label={locale === 'fr' ? 'Poids' : locale === 'ja' ? '体重' : 'Weight'} value={profile.weightKg ? `${profile.weightKg} kg` : optionalText(locale)} />
            <ProfileRow label={locale === 'fr' ? 'Taille' : locale === 'ja' ? '身長' : 'Height'} value={profile.heightCm ? `${profile.heightCm} cm` : optionalText(locale)} />
            <ProfileRow label={locale === 'fr' ? 'Objectif' : locale === 'ja' ? '目標' : 'Goal'} value={goalLabel(profile.goal, locale)} />
            <ProfileRow label={locale === 'fr' ? 'Confort' : locale === 'ja' ? '快適さ' : 'Comfort'} value={comfortLabel(profile.comfortLevel, locale)} />
            <ProfileRow label={locale === 'fr' ? 'Mobilité' : locale === 'ja' ? '動きやすさ' : 'Mobility'} value={mobilityLabel(profile.mobilityLevel, locale)} />
            <ProfileRow label={locale === 'fr' ? 'Moment préféré' : locale === 'ja' ? '希望時間' : 'Preferred time'} value={timeLabel(profile.preferredDailyTime, locale)} />
          </View>
          <PrimaryButton label={locale === 'fr' ? 'Modifier mon profil' : locale === 'ja' ? 'プロフィールを編集' : 'Edit my profile'} onPress={() => navigation.navigate('EditProfile')} />
          <PrimaryButton label={locale === 'fr' ? 'Bilan corporel hebdomadaire' : locale === 'ja' ? 'Weekly Body Check' : 'Weekly Body Check'} onPress={() => navigation.navigate('WeeklyBodyCheck')} />
          <PrimaryButton label={locale === 'fr' ? 'Mes fonctions Pro' : locale === 'ja' ? 'Pro機能' : 'My Pro features'} onPress={() => navigation.navigate('ProHub')} />
          <HealthOverview guidance={guidance} locale={locale} profile={profile} />
        </>
      ) : (
        <>
          <BmiOverviewCard heightCm={null} locale={locale} weightKg={null} />
          <View style={styles.panel}>
            <Text style={styles.description}>
              {locale === 'fr'
                ? 'Votre profil apparaîtra ici après la configuration.'
                : locale === 'ja'
                  ? '設定後、ここにプロフィールが表示されます。'
                  : 'Your profile will appear here after setup.'}
            </Text>
          </View>
        </>
      )}
    </AppScreen>
  );
}

function bonusMessage(locale: Locale, bonusPoints: number) {
  if (locale === 'fr') return `Bonus quotidien +${bonusPoints} point${bonusPoints > 1 ? 's' : ''}`;
  if (locale === 'ja') return `デイリーボーナス +${bonusPoints}ポイント`;
  return `Daily bonus +${bonusPoints} point${bonusPoints > 1 ? 's' : ''}`;
}

function adjustmentMessage(locale: Locale, reason: string, points: number) {
  const label =
    reason === 'missed_days'
      ? locale === 'fr'
        ? 'Ajustement jours manqués'
        : locale === 'ja'
          ? '未起動日の調整'
          : 'Missed days adjustment'
      : locale === 'fr'
        ? 'Jour sans séance'
        : locale === 'ja'
          ? '運動なしの日の調整'
          : 'No workout yesterday';

  return `${label}: ${points} point${Math.abs(points) > 1 ? 's' : ''}`;
}

function RewardsOverview({
  locale,
  rewards,
}: {
  locale: Locale;
  rewards: ReturnType<typeof useRewards>['rewards'];
}) {
  const title = locale === 'fr' ? 'Points et médailles' : locale === 'ja' ? 'ポイントとメダル' : 'Points and medals';
  const totalLabel = locale === 'fr' ? 'Points totaux' : locale === 'ja' ? '合計ポイント' : 'Total Points';
  const loginDaysLabel = locale === 'fr' ? 'Jours d’ouverture' : locale === 'ja' ? 'ログイン日数' : 'Login days';
  const medalLabel = locale === 'fr' ? 'Médailles' : locale === 'ja' ? 'メダル' : 'Medals';
  const currentMedal = getCurrentMedalName(rewards.totalPoints);
  const nextMedal = getNextMedal(rewards.totalPoints);
  const currentMedalLabel = locale === 'fr' ? 'Médaille actuelle' : locale === 'ja' ? '現在のメダル' : 'Current Medal';
  const nextMedalLabel = locale === 'fr' ? 'Prochaine médaille' : locale === 'ja' ? '次のメダル' : 'Next Medal';

  return (
    <View style={styles.panel}>
      <Text style={styles.sectionHeading}>{title}</Text>
      <View style={styles.rewardsStats}>
        <View style={styles.rewardStatCard}>
          <Text style={styles.healthLabel}>{totalLabel}</Text>
          <Text style={styles.rewardStatValue}>{rewards.totalPoints}</Text>
        </View>
        <View style={styles.rewardStatCard}>
          <Text style={styles.healthLabel}>{loginDaysLabel}</Text>
          <Text style={styles.rewardStatValue}>{rewards.loginDaysCount}</Text>
        </View>
      </View>
      <View style={styles.currentMedalCard}>
        <Text style={styles.currentMedalLabel}>{currentMedalLabel}</Text>
        <Text style={styles.currentMedalValue}>{currentMedal}</Text>
        <Text style={styles.nextMedalText}>
          {nextMedal
            ? `${nextMedalLabel}: ${nextMedal.name} at ${nextMedal.pointsRequired} points`
            : `${nextMedalLabel}: Legend`}
        </Text>
      </View>
      <Text style={styles.medalTitle}>{medalLabel}</Text>
      <View style={styles.medalGrid}>
        {medalTiers.map((tier) => {
          const unlocked = rewards.totalPoints >= tier.pointsRequired;
          return (
            <View key={tier.level} style={[styles.medalCard, !unlocked && styles.medalCardLocked]}>
              <Text style={[styles.medalIcon, !unlocked && styles.medalIconLocked]}>🏅</Text>
              <Text style={[styles.medalText, !unlocked && styles.medalTextLocked]}>
                {tier.name}
              </Text>
              <Text style={styles.medalPoints}>{tier.pointsRequired} pts</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

function HealthOverview({
  guidance,
  locale,
  profile,
}: {
  guidance: PersonalizedGuidance;
  locale: Locale;
  profile: UserProfile;
}) {
  return (
    <View style={styles.panel}>
      <Text style={styles.sectionHeading}>{locale === 'fr' ? 'Vue santé' : locale === 'ja' ? '健康の概要' : 'Health overview'}</Text>
      <View style={styles.healthGrid}>
        <HealthCard label={locale === 'fr' ? 'Mobilité' : locale === 'ja' ? '動きやすさ' : 'Mobility'} value={mobilityLabel(profile.mobilityLevel, locale)} />
        <HealthCard label={locale === 'fr' ? 'Confort' : locale === 'ja' ? '快適さ' : 'Comfort'} value={comfortLabel(profile.comfortLevel, locale)} />
        <HealthCard label={locale === 'fr' ? 'Objectif' : locale === 'ja' ? '主な目標' : 'Main goal'} value={goalLabel(profile.goal, locale)} />
        <HealthCard label={locale === 'fr' ? 'Moment préféré' : locale === 'ja' ? '希望時間' : 'Preferred daily time'} value={timeLabel(profile.preferredDailyTime, locale)} />
      </View>
      <View style={styles.recommendationBox}>
        <Text style={styles.recommendationText}>{guidance.recommendedExerciseStyle}</Text>
        <Text style={styles.recommendationText}>{guidance.shortReasonMessage}</Text>
      </View>
    </View>
  );
}

function HealthCard({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.healthCard}>
      <Text style={styles.healthLabel}>{label}</Text>
      <Text style={styles.healthValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.primaryLight,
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
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  row: {
    borderBottomColor: appTheme.colors.border,
    borderBottomWidth: 1,
    gap: appTheme.spacing.xs,
    paddingVertical: appTheme.spacing.sm,
  },
  rowLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  rowValue: {
    color: appTheme.colors.text,
    flexShrink: 1,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 27,
  },
  sectionHeading: {
    color: appTheme.colors.text,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
  },
  healthGrid: {
    gap: appTheme.spacing.sm,
  },
  healthCard: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
  },
  healthLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 21,
  },
  healthValue: {
    color: appTheme.colors.text,
    fontSize: 19,
    fontWeight: '900',
    lineHeight: 26,
  },
  recommendationBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.md,
  },
  recommendationText: {
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 25,
  },
  noticeBox: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    padding: appTheme.spacing.md,
  },
  noticeText: {
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 25,
  },
  bonusNotice: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    padding: appTheme.spacing.md,
  },
  bonusNoticeText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 25,
    textAlign: 'center',
  },
  rewardsStats: {
    gap: appTheme.spacing.sm,
  },
  rewardStatCard: {
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
  },
  rewardStatValue: {
    color: appTheme.colors.primaryStrong,
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
  },
  medalTitle: {
    color: appTheme.colors.text,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  currentMedalCard: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.md,
  },
  currentMedalLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  currentMedalValue: {
    color: appTheme.colors.primaryStrong,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
  },
  nextMedalText: {
    color: appTheme.colors.text,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
  medalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: appTheme.spacing.sm,
  },
  medalCard: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: 2,
    minHeight: 100,
    padding: appTheme.spacing.sm,
    width: '31%',
  },
  medalCardLocked: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
    opacity: 0.58,
  },
  medalIcon: {
    fontSize: 28,
    lineHeight: 34,
  },
  medalIconLocked: {
    opacity: 0.45,
  },
  medalText: {
    color: appTheme.colors.text,
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 17,
    textAlign: 'center',
  },
  medalTextLocked: {
    color: appTheme.colors.mutedText,
  },
  medalPoints: {
    color: appTheme.colors.mutedText,
    fontSize: 12,
    fontWeight: '800',
    lineHeight: 15,
  },
});
