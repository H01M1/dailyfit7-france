import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { ENABLE_DEVELOPER_JAPANESE } from '../../../config/developerFeatures';
import { useI18n } from '../../../i18n/I18nProvider';
import { OnboardingScreen } from '../../../shared/ui/OnboardingScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'LanguageSelection'>;

export function LanguageSelectionScreen({ navigation }: Props) {
  const { setLocale, t } = useI18n();

  return (
    <OnboardingScreen title={t('language.title')} description={t('language.description')}>
      <PrimaryButton
        label={t('language.french')}
        onPress={() => {
          setLocale('fr');
          navigation.navigate('OnboardingWelcome');
        }}
      />
      <SecondaryButton
        label={t('language.english')}
        onPress={() => {
          setLocale('en');
          navigation.navigate('OnboardingWelcome');
        }}
      />
      {ENABLE_DEVELOPER_JAPANESE ? (
        <SecondaryButton
          label="日本語（開発確認用）"
          onPress={() => {
            setLocale('ja');
            navigation.navigate('OnboardingWelcome');
          }}
        />
      ) : null}
    </OnboardingScreen>
  );
}
