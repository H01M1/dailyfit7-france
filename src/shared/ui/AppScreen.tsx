import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appTheme } from '../../theme/theme';

type AppScreenProps = {
  children: React.ReactNode;
  contentStyle?: ViewStyle;
  innerStyle?: ViewStyle;
  topSafeArea?: boolean;
};

export function AppScreen({ children, contentStyle, innerStyle, topSafeArea = true }: AppScreenProps) {
  return (
    <SafeAreaView edges={topSafeArea ? ['top', 'bottom'] : ['bottom']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={[styles.content, contentStyle]}>
        <View style={[styles.inner, innerStyle]}>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: appTheme.spacing.md,
    paddingVertical: appTheme.spacing.lg,
  },
  inner: {
    flex: 1,
    gap: appTheme.spacing.lg,
  },
});
