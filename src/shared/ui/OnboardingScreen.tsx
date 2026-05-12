import { StyleSheet, Text, View } from 'react-native';

import { appTheme } from '../../theme/theme';
import { AppScreen } from './AppScreen';

type OnboardingScreenProps = {
  title: string;
  description?: string;
  children: React.ReactNode;
};

export function OnboardingScreen({ title, description, children }: OnboardingScreenProps) {
  return (
    <AppScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {description ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      <View style={styles.actions}>{children}</View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'center',
  },
  header: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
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
  actions: {
    gap: appTheme.spacing.md,
  },
});
