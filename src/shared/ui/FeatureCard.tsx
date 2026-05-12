import { StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../../theme/theme';

type FeatureCardProps = {
  label: string;
};

export function FeatureCard({ label }: FeatureCardProps) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.primarySoft,
    borderRadius: appTheme.radius.sm,
    padding: appTheme.spacing.md,
  },
  label: {
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
});
