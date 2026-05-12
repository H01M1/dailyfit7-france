import { Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';
import { deleteAccount } from '../infrastructure/supabaseAuthService';

type Props = NativeStackScreenProps<RootStackParamList, 'AccountDeletion'>;

export function AccountDeletionScreen({ navigation }: Props) {
  const { t } = useI18n();

  async function confirmDeletion() {
    await deleteAccount();
    Alert.alert(t('accountDeletion.safeNotice'));
  }

  return (
    <AppScreen>
      <View style={styles.panel}>
        <Text style={styles.title}>{t('accountDeletion.title')}</Text>
        <Text style={styles.description}>{t('accountDeletion.description')}</Text>
      </View>
      <PrimaryButton label={t('accountDeletion.confirmAction')} onPress={confirmDeletion} />
      <SecondaryButton label={t('accountDeletion.backAction')} onPress={() => navigation.goBack()} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  panel: {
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
});
