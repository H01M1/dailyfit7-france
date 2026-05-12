import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import { OnboardingScreen } from '../../../shared/ui/OnboardingScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'MedicalDisclaimer'>;

export function MedicalDisclaimerScreen({ navigation }: Props) {
  const { t } = useI18n();

  return (
    <OnboardingScreen title={t('medical.title')} description={t('medical.description')}>
      <PrimaryButton
        label={t('common.acceptContinue')}
        onPress={() => navigation.navigate('GdprConsent')}
      />
    </OnboardingScreen>
  );
}
