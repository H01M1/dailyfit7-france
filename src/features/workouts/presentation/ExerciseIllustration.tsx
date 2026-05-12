import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { getIllustrationAsset } from '../../../assets/illustrations/illustrationAssets';
import { useI18n } from '../../../i18n/I18nProvider';
import { appTheme } from '../../../theme/theme';

type ExerciseIllustrationProps = {
  illustrationKey: string;
  accessibilityLabel: string;
  fallbackIllustrationKey?: string;
  showGuideLabel?: boolean;
  size?: 'compact' | 'large';
};

function getPoseType(illustrationKey: string) {
  if (illustrationKey.includes('rest')) {
    return illustrationKey.includes('breathe') ? 'breathing' : 'seated';
  }

  if (illustrationKey.includes('breathing') || illustrationKey.includes('breath')) {
    return 'breathing';
  }

  if (
    illustrationKey.includes('flexibility') ||
    illustrationKey.includes('stretch') ||
    illustrationKey.includes('neck') ||
    illustrationKey.includes('ankle')
  ) {
    return 'stretch';
  }

  if (
    illustrationKey.includes('balance') ||
    illustrationKey.includes('legs') ||
    illustrationKey.includes('cardio') ||
    illustrationKey.includes('side') ||
    illustrationKey.includes('step') ||
    illustrationKey.includes('march')
  ) {
    return 'sideStep';
  }

  if (
    illustrationKey.includes('seated') ||
    illustrationKey.includes('sit') ||
    illustrationKey.includes('quiet') ||
    illustrationKey.includes('core')
  ) {
    return 'seated';
  }

  return 'standing';
}

export function ExerciseIllustration({
  accessibilityLabel,
  fallbackIllustrationKey,
  illustrationKey,
  showGuideLabel = true,
  size = 'compact',
}: ExerciseIllustrationProps) {
  const { t } = useI18n();
  const dimension = size === 'large' ? 220 : 132;
  const specificAsset = getIllustrationAsset(illustrationKey);
  const fallbackAsset = fallbackIllustrationKey ? getIllustrationAsset(fallbackIllustrationKey) : undefined;
  const [imageLoadFailed, setImageLoadFailed] = useState(false);
  const imageAsset = imageLoadFailed && fallbackAsset ? fallbackAsset : specificAsset ?? fallbackAsset;
  const poseType = getPoseType(illustrationKey);

  useEffect(() => {
    setImageLoadFailed(false);
  }, [fallbackIllustrationKey, illustrationKey]);

  return (
    <View
      accessible
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="image"
      style={[styles.card, size === 'large' ? styles.largeCard : styles.compactCard]}
    >
      {showGuideLabel ? <Text style={styles.guideLabel}>{t('workouts.visualGuide')}</Text> : null}
      {imageAsset && !imageLoadFailed ? (
        <Image
          onError={() => setImageLoadFailed(true)}
          resizeMode="contain"
          source={imageAsset}
          style={[
            styles.image,
            size === 'large' ? styles.largeImage : styles.compactImage,
            { height: dimension },
          ]}
        />
      ) : (
        <Svg width={dimension} height={dimension} viewBox="0 0 160 160">
          <Circle cx={80} cy={136} r={42} fill={appTheme.colors.surface} opacity={0.7} />
          <Circle cx={80} cy={39} r={15} fill={appTheme.colors.accent} stroke={appTheme.colors.primaryStrong} strokeWidth={2} />
          <Line x1={80} y1={55} x2={80} y2={92} stroke={appTheme.colors.primaryStrong} strokeWidth={10} strokeLinecap="round" />

          {poseType === 'seated' ? (
            <>
              <Rect x={42} y={100} width={78} height={12} rx={6} fill={appTheme.colors.primary} stroke={appTheme.colors.border} strokeWidth={2} />
              <Line x1={58} y1={112} x2={58} y2={132} stroke={appTheme.colors.primaryStrong} strokeWidth={7} strokeLinecap="round" />
              <Line x1={104} y1={112} x2={104} y2={132} stroke={appTheme.colors.primaryStrong} strokeWidth={7} strokeLinecap="round" />
              <Line x1={80} y1={90} x2={56} y2={104} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={90} x2={110} y2={104} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
            </>
          ) : (
            <>
              <Line x1={80} y1={92} x2={58} y2={128} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={92} x2={102} y2={128} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
            </>
          )}

          {poseType === 'sideStep' ? (
            <>
              <Line x1={80} y1={66} x2={44} y2={82} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={66} x2={116} y2={82} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Circle cx={112} cy={120} r={9} fill={appTheme.colors.accentLight} stroke={appTheme.colors.primaryStrong} strokeWidth={2} opacity={0.85} />
              <Path d="M44 136 C62 124, 96 124, 116 136" stroke={appTheme.colors.accent} strokeWidth={7} fill="none" strokeLinecap="round" />
            </>
          ) : poseType === 'stretch' ? (
            <>
              <Line x1={80} y1={66} x2={46} y2={54} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={66} x2={114} y2={54} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Path d="M118 32 C132 44, 132 66, 118 78" stroke={appTheme.colors.accent} strokeWidth={6} fill="none" strokeLinecap="round" />
            </>
          ) : poseType === 'breathing' ? (
            <>
              <Line x1={80} y1={66} x2={56} y2={78} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={66} x2={104} y2={78} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Circle cx={80} cy={82} r={29} stroke={appTheme.colors.accent} strokeWidth={6} fill="none" opacity={0.9} />
              <Circle cx={80} cy={82} r={39} stroke={appTheme.colors.accentLight} strokeWidth={5} fill="none" opacity={0.9} />
            </>
          ) : (
            <>
              <Line x1={80} y1={66} x2={52} y2={86} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Line x1={80} y1={66} x2={108} y2={86} stroke={appTheme.colors.primaryStrong} strokeWidth={8} strokeLinecap="round" />
              <Path d="M112 52 C126 62, 126 82, 112 92" stroke={appTheme.colors.accent} strokeWidth={6} fill="none" strokeLinecap="round" />
            </>
          )}

          <Rect x={128} y={80} width={10} height={54} rx={5} fill={appTheme.colors.border} />
          <Rect x={116} y={80} width={32} height={8} rx={4} fill={appTheme.colors.border} />
          <Circle cx={132} cy={76} r={4} fill={appTheme.colors.accent} />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primaryLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  guideLabel: {
    color: appTheme.colors.primaryStrong,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: appTheme.spacing.sm,
    textAlign: 'center',
  },
  compactCard: {
    minHeight: 148,
    padding: appTheme.spacing.sm,
  },
  largeCard: {
    minHeight: 236,
    padding: appTheme.spacing.md,
    width: '100%',
  },
  image: {
    borderRadius: appTheme.radius.sm,
    maxWidth: '100%',
    width: '100%',
  },
  compactImage: {
    maxHeight: 132,
  },
  largeImage: {
    maxHeight: 220,
  },
});
