import { StyleSheet, Text, View } from 'react-native';

import { getMedalSvgComponent } from '../../../assets/medals/medalAssets';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { appTheme } from '../../../theme/theme';
import { useRewards } from '../application/RewardsProvider';
import { getCurrentMedalName, getNextMedal, medalTiers } from '../domain/rewards';

function copy(locale: Locale) {
  if (locale === 'fr') {
    return {
      currentMedal: 'Médaille actuelle',
      locked: 'Verrouillée',
      medals: 'Collection de médailles',
      nextMedal: 'Prochaine médaille',
      noMedal: 'Pas encore de médaille',
      specialMedal: 'Médaille spéciale',
      title: 'Médailles',
      totalPoints: 'Points totaux',
      welcomeDescription: 'Obtenue lors de votre première arrivée sur l’accueil.',
      welcomeTitle: 'Welcome Medal',
    };
  }

  if (locale === 'ja') {
    return {
      currentMedal: '現在のメダル',
      locked: 'ロック中',
      medals: 'メダルコレクション',
      nextMedal: '次のメダル',
      noMedal: 'まだメダルはありません',
      specialMedal: 'Special Medal',
      title: 'メダル',
      totalPoints: '合計ポイント',
      welcomeDescription: '初めてHomeに入った記念メダルです。',
      welcomeTitle: 'Welcome Medal',
    };
  }

  return {
    currentMedal: 'Current Medal',
    locked: 'Locked',
    medals: 'Medal Collection',
    nextMedal: 'Next Medal',
    noMedal: 'No medal yet',
    specialMedal: 'Special Medal',
    title: 'Medals',
    totalPoints: 'Total Points',
    welcomeDescription: 'Earned the first time you reach Home.',
    welcomeTitle: 'Welcome Medal',
  };
}

export function CollectionScreen() {
  const { locale } = useI18n();
  const { rewards } = useRewards();
  const labels = copy(locale);
  const currentMedal = getCurrentMedalName(rewards.totalPoints);
  const nextMedal = getNextMedal(rewards.totalPoints);
  const WelcomeMedalSvg = getMedalSvgComponent('Welcome Medal');

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{labels.title}</Text>
        <Text style={styles.totalLabel}>{labels.totalPoints}</Text>
        <Text style={styles.totalPoints}>{rewards.totalPoints}</Text>
      </View>

      <View style={styles.summaryGrid}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{labels.currentMedal}</Text>
          <Text style={styles.summaryValue}>
            {currentMedal === 'No medal yet' ? labels.noMedal : currentMedal}
          </Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>{labels.nextMedal}</Text>
          <Text style={styles.summaryValue}>
            {nextMedal ? `${nextMedal.name} at ${nextMedal.pointsRequired} pts` : 'Legend'}
          </Text>
        </View>
      </View>

      <View style={styles.collectionPanel}>
        <Text style={styles.sectionTitle}>{labels.specialMedal}</Text>
        <View style={[styles.welcomeCard, !rewards.welcomeMedalAwarded && styles.medalCardLocked]}>
          {WelcomeMedalSvg ? (
            <View style={[styles.medalSvgBox, !rewards.welcomeMedalAwarded && styles.medalImageLocked]}>
              <WelcomeMedalSvg
                accessible
                accessibilityLabel="Welcome Medal"
                height={96}
                width={96}
              />
            </View>
          ) : (
            <View style={[styles.medalFallback, !rewards.welcomeMedalAwarded && styles.medalFallbackLocked]}>
              <Text style={[styles.medalFallbackIcon, !rewards.welcomeMedalAwarded && styles.medalNameLocked]}>
                Medal
              </Text>
            </View>
          )}
          <View style={styles.welcomeTextBlock}>
            <Text style={[styles.medalName, !rewards.welcomeMedalAwarded && styles.medalNameLocked]}>
              {labels.welcomeTitle}
            </Text>
            <Text style={styles.medalPoints}>{labels.welcomeDescription}</Text>
            {!rewards.welcomeMedalAwarded ? <Text style={styles.lockBadgeInline}>{labels.locked}</Text> : null}
          </View>
        </View>

        <Text style={styles.sectionTitle}>{labels.medals}</Text>
        <View style={styles.medalGrid}>
          {medalTiers.map((tier) => {
            const unlocked = rewards.totalPoints >= tier.pointsRequired;
            const MedalSvg = getMedalSvgComponent(tier.name);

            return (
              <View key={tier.level} style={[styles.medalCard, !unlocked && styles.medalCardLocked]}>
                <View style={styles.imageFrame}>
                  {MedalSvg ? (
                    <View style={[styles.medalSvgBox, !unlocked && styles.medalImageLocked]}>
                      <MedalSvg
                        accessible
                        accessibilityLabel={`${tier.name} medal`}
                        height={96}
                        width={96}
                      />
                    </View>
                  ) : (
                    <View style={[styles.medalFallback, !unlocked && styles.medalFallbackLocked]}>
                      <Text style={[styles.medalFallbackIcon, !unlocked && styles.medalNameLocked]}>Medal</Text>
                    </View>
                  )}
                  {!unlocked ? <Text style={styles.lockBadge}>{labels.locked}</Text> : null}
                </View>
                <Text style={[styles.medalName, !unlocked && styles.medalNameLocked]}>{tier.name}</Text>
                <Text style={styles.medalPoints}>{tier.pointsRequired} pts</Text>
              </View>
            );
          })}
        </View>
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.lg,
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  totalLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 24,
  },
  totalPoints: {
    color: appTheme.colors.primaryStrong,
    fontSize: 42,
    fontWeight: '900',
    lineHeight: 48,
  },
  summaryGrid: {
    gap: appTheme.spacing.md,
  },
  summaryCard: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    padding: appTheme.spacing.lg,
  },
  summaryLabel: {
    color: appTheme.colors.mutedText,
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 23,
  },
  summaryValue: {
    color: appTheme.colors.text,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
  },
  collectionPanel: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  welcomeCard: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: appTheme.spacing.md,
    padding: appTheme.spacing.md,
  },
  welcomeTextBlock: {
    flex: 1,
    gap: appTheme.spacing.xs,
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
    gap: appTheme.spacing.md,
    minHeight: 178,
    padding: appTheme.spacing.md,
    width: '48%',
  },
  medalCardLocked: {
    backgroundColor: appTheme.colors.background,
    borderColor: appTheme.colors.border,
  },
  imageFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
    position: 'relative',
    width: '100%',
  },
  medalSvgBox: {
    alignItems: 'center',
    height: 96,
    justifyContent: 'center',
    width: 96,
  },
  medalImageLocked: {
    opacity: 0.34,
  },
  medalFallback: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    height: 96,
    justifyContent: 'center',
    width: 96,
  },
  medalFallbackLocked: {
    opacity: 0.38,
  },
  medalFallbackIcon: {
    color: appTheme.colors.primaryStrong,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  lockBadge: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    bottom: 0,
    color: appTheme.colors.mutedText,
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: 2,
    position: 'absolute',
  },
  lockBadgeInline: {
    alignSelf: 'flex-start',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    color: appTheme.colors.mutedText,
    fontSize: 12,
    fontWeight: '900',
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: 2,
  },
  medalName: {
    color: appTheme.colors.text,
    fontSize: 21,
    fontWeight: '900',
    lineHeight: 28,
    textAlign: 'center',
  },
  medalNameLocked: {
    color: appTheme.colors.mutedText,
  },
  medalPoints: {
    color: appTheme.colors.mutedText,
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 22,
  },
});
