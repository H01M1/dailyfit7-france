import { StyleSheet, Text, View } from 'react-native';

import { useI18n } from '../../../i18n/I18nProvider';
import { appTheme } from '../../../theme/theme';

type MockAdMobBannerProps = {
  adUnitId: string;
  requestNonPersonalizedAdsOnly: boolean;
};

export function MockAdMobBanner({
  adUnitId: _adUnitId,
  requestNonPersonalizedAdsOnly: _requestNonPersonalizedAdsOnly,
}: MockAdMobBannerProps) {
  const { t } = useI18n();

  return (
    <View accessibilityRole="text" style={styles.container}>
      <Text style={styles.label}>{t('ads.bannerText')}</Text>
      <Text style={styles.notice}>{t('ads.consentNotice')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.sm,
    borderWidth: 1,
    gap: appTheme.spacing.xs,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.sm,
  },
  label: {
    color: appTheme.colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  notice: {
    color: appTheme.colors.mutedText,
    fontSize: 12,
    textAlign: 'center',
  },
});
