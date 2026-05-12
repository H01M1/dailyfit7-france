import { Pressable, StyleSheet, Text } from 'react-native';

import { appTheme } from '../../theme/theme';

type SecondaryButtonProps = {
  label: string;
  onPress: () => void;
};

export function SecondaryButton({ label, onPress }: SecondaryButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 64,
    paddingHorizontal: appTheme.spacing.lg,
  },
  pressed: {
    opacity: 0.8,
  },
  label: {
    ...appTheme.typography.button,
    color: appTheme.colors.primaryStrong,
    flexShrink: 1,
    textAlign: 'center',
  },
});
