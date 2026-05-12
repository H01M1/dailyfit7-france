import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { OnboardingScreen } from '../../../shared/ui/OnboardingScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'OnboardingWelcome'>;

export function OnboardingWelcomeScreen({ navigation }: Props) {
  const { t } = useI18n();

  return (
    <OnboardingScreen title={t('onboarding.title')} description={t('onboarding.description')}>
      <PrimaryButton
        label={t('common.continue')}
        onPress={() => navigation.navigate('MedicalDisclaimer')}
      />
    </OnboardingScreen>
  );
}
