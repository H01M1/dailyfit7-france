import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polygon, Text as SvgText } from 'react-native-svg';

import { useI18n } from '../../../i18n/I18nProvider';
import { appTheme } from '../../../theme/theme';
import type { UserCategoryScores } from '../domain/progress';
import { progressMetrics } from '../domain/progress';

type RadarChartProps = {
  scores: UserCategoryScores;
  size?: number;
  compact?: boolean;
  showVertexLabels?: boolean;
};

function getPoint(index: number, value: number, radius: number, center: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * index) / progressMetrics.length;
  const safeValue = Number.isFinite(value) ? Math.max(0, value) : 0;
  const distance = (safeValue / 100) * radius;

  return {
    x: center + Math.cos(angle) * distance,
    y: center + Math.sin(angle) * distance,
  };
}

function toPointList(points: Array<{ x: number; y: number }>) {
  return points.map((point) => `${point.x},${point.y}`).join(' ');
}

const compactLabels = ['Posture', 'Legs', 'Balance', 'Flex', 'Breath', 'Core', 'Cardio'];

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function RadarChart({ scores, size = 280, compact = false, showVertexLabels = false }: RadarChartProps) {
  const { locale } = useI18n();
  const center = size / 2;
  const radius = compact && showVertexLabels ? size * 0.34 : compact ? size * 0.31 : size * 0.32;
  const chartPoints = progressMetrics.map((metric, index) =>
    getPoint(index, scores[metric.key], radius, center),
  );
  const outerPoints = progressMetrics.map((_, index) => getPoint(index, 100, radius, center));
  const midPoints = progressMetrics.map((_, index) => getPoint(index, 50, radius, center));

  return (
    <View style={styles.container}>
      <Svg width={size} height={size} accessibilityLabel="Progress radar chart">
        <Polygon
          points={toPointList(outerPoints)}
          fill={appTheme.colors.primaryLight}
          stroke={appTheme.colors.border}
          strokeWidth={2}
        />
        <Polygon
          points={toPointList(midPoints)}
          fill="transparent"
          stroke={appTheme.colors.border}
          strokeWidth={1}
        />
        {outerPoints.map((point, index) => (
          <Line
            key={progressMetrics[index].key}
            x1={center}
            y1={center}
            x2={point.x}
            y2={point.y}
            stroke={appTheme.colors.border}
            strokeWidth={1}
          />
        ))}
        <Polygon
          points={toPointList(chartPoints)}
          fill={appTheme.colors.accentLight}
          fillOpacity={0.9}
          stroke={appTheme.colors.primaryStrong}
          strokeWidth={3}
        />
        {chartPoints.map((point, index) => (
          <Circle
            key={`${progressMetrics[index].key}-point`}
            cx={point.x}
            cy={point.y}
            r={4}
            fill={appTheme.colors.primaryStrong}
          />
        ))}
        {showVertexLabels
          ? outerPoints.map((point, index) => {
              const metric = progressMetrics[index];
              const labelPoint = getPoint(index, 116, radius, center);
              const x = clamp(labelPoint.x, 28, size - 28);
              const y = clamp(labelPoint.y + 4, 15, size - 8);

              return (
                <SvgText
                  key={`${metric.key}-compact-label`}
                  x={x}
                  y={y}
                  fill={appTheme.colors.text}
                  fontSize={11}
                  fontWeight="800"
                  textAnchor={point.x < center - 8 ? 'end' : point.x > center + 8 ? 'start' : 'middle'}
                >
                  {compactLabels[index]}
                </SvgText>
              );
            })
          : null}
        {!compact && !showVertexLabels
          ? outerPoints.map((point, index) => {
              const metric = progressMetrics[index];
              const label = locale === 'fr' ? metric.labelFr : metric.labelEn;
              const labelPoint = getPoint(index, 116, radius, center);

              return (
                <SvgText
                  key={`${metric.key}-label`}
                  x={labelPoint.x}
                  y={labelPoint.y}
                  fill={appTheme.colors.text}
                  fontSize={12}
                  fontWeight="700"
                  textAnchor={point.x < center - 8 ? 'end' : point.x > center + 8 ? 'start' : 'middle'}
                >
                  {label}
                </SvgText>
              );
            })
          : null}
      </Svg>
      {compact ? null : <Text style={styles.caption}>points</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  caption: {
    color: appTheme.colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
    marginTop: -appTheme.spacing.md,
  },
});
