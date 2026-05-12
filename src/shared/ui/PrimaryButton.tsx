import { Pressable, StyleSheet, Text } from 'react-native';

import { appTheme } from '../../theme/theme';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
};

export function PrimaryButton({ label, onPress }: PrimaryButtonProps) {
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
    backgroundColor: appTheme.colors.accent,
    borderColor: appTheme.colors.border,
    borderWidth: 1,
    borderRadius: appTheme.radius.md,
    minHeight: 64,
    justifyContent: 'center',
    paddingHorizontal: appTheme.spacing.lg,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...appTheme.typography.button,
    color: appTheme.colors.text,
    flexShrink: 1,
    textAlign: 'center',
  },
});
