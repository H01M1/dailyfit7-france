import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { appTheme } from '../../../theme/theme';
import {
  getCategoryLabel,
  getDifficultyLabel,
  getWorkoutDescription,
  getWorkoutsByCategory,
  getWorkoutTitle,
} from '../application/workoutSelectors';
import type { WorkoutCategory } from '../domain/workout';
import { workoutCategories } from '../infrastructure/seedWorkouts';

type Props = NativeStackScreenProps<RootStackParamList, 'CategoryWorkouts'>;

function screenCopy(locale: 'fr' | 'en' | 'ja') {
  if (locale === 'fr') {
    return {
      backToCategories: 'Retour aux catégories',
      chooseCategory: 'Choisir une catégorie',
      exercisesSuffix: 'exercices',
    };
  }

  if (locale === 'ja') {
    return {
      backToCategories: 'カテゴリに戻る',
      chooseCategory: 'カテゴリを選ぶ',
      exercisesSuffix: 'エクササイズ',
    };
  }

  return {
    backToCategories: 'Back to categories',
    chooseCategory: 'Choose a category',
    exercisesSuffix: 'exercises',
  };
}

export function CategoryWorkoutsScreen({ navigation, route }: Props) {
  const { locale, t } = useI18n();
  const copy = screenCopy(locale);
  const startsWithCategorySelection = route.params.category === 'all';
  const [selectedCategory, setSelectedCategory] = useState<WorkoutCategory | null>(
    route.params.category === 'all' ? null : route.params.category,
  );

  if (!selectedCategory) {
    return (
      <AppScreen>
        <View style={styles.header}>
          <Text style={styles.kicker}>{t('workouts.categoryPageTitle')}</Text>
          <Text style={styles.title}>{copy.chooseCategory}</Text>
        </View>

        <View style={styles.categoryGrid}>
          {workoutCategories.map((category) => (
            <Pressable
              accessibilityRole="button"
              key={category}
              onPress={() => setSelectedCategory(category)}
              style={({ pressed }) => [styles.categoryButton, pressed && styles.pressed]}
            >
              <Text style={styles.categoryButtonTitle}>{getCategoryLabel(category, locale)}</Text>
            </Pressable>
          ))}
        </View>
      </AppScreen>
    );
  }

  const workouts = getWorkoutsByCategory(selectedCategory);
  const selectedCategoryLabel = getCategoryLabel(selectedCategory, locale);

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.kicker}>{t('workouts.categoryPageTitle')}</Text>
        <Text style={styles.title}>{`${selectedCategoryLabel} ${copy.exercisesSuffix}`}</Text>
      </View>

      {startsWithCategorySelection ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => setSelectedCategory(null)}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Text style={styles.backButtonText}>{copy.backToCategories}</Text>
        </Pressable>
      ) : null}

      <View style={styles.list}>
        {workouts.map((workout) => (
          <Pressable
            accessibilityRole="button"
            key={workout.id}
            onPress={() => navigation.navigate('WorkoutDetail', { workoutId: workout.id })}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <Text style={styles.cardTitle}>{getWorkoutTitle(workout, locale)}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaPill}>{getDifficultyLabel(workout.difficulty, locale)}</Text>
              <Text style={styles.metaPill}>{t('workouts.duration')}</Text>
            </View>
            <Text style={styles.cardDescription} numberOfLines={2}>
              {getWorkoutDescription(workout, locale)}
            </Text>
            <Text style={styles.cardAction}>{t('workouts.detail')}</Text>
          </Pressable>
        ))}
      </View>
    </AppScreen>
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
  kicker: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '800',
  },
  title: {
    ...appTheme.typography.title,
    color: appTheme.colors.text,
  },
  list: {
    gap: appTheme.spacing.md,
  },
  categoryGrid: {
    gap: appTheme.spacing.sm,
  },
  categoryButton: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 82,
    padding: appTheme.spacing.lg,
  },
  categoryButtonTitle: {
    color: appTheme.colors.primaryStrong,
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.primarySoft,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    minHeight: 58,
    justifyContent: 'center',
    padding: appTheme.spacing.md,
  },
  backButtonText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  pressed: {
    opacity: 0.85,
  },
  cardTitle: {
    ...appTheme.typography.header,
    color: appTheme.colors.text,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: appTheme.spacing.sm,
  },
  metaPill: {
    backgroundColor: appTheme.colors.accentLight,
    borderRadius: appTheme.radius.sm,
    color: appTheme.colors.primaryStrong,
    fontSize: 15,
    fontWeight: '800',
    lineHeight: 18,
    paddingHorizontal: appTheme.spacing.sm,
    paddingVertical: appTheme.spacing.xs,
  },
  cardDescription: {
    ...appTheme.typography.body,
    color: appTheme.colors.mutedText,
  },
  cardAction: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '800',
  },
});
