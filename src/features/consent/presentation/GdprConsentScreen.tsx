import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useMockAdConsent } from '../../ads/application/MockAdConsentProvider';
import { useI18n } from '../../../i18n/I18nProvider';
import { OnboardingScreen } from '../../../shared/ui/OnboardingScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'GdprConsent'>;

export function GdprConsentScreen({ navigation }: Props) {
  const { t } = useI18n();
  const { adConsentStatus } = useMockAdConsent();

  function continueAfterGdpr() {
    if (adConsentStatus === 'unknown') {
      navigation.navigate('AdConsent', { nextRoute: 'EmailAuth' });
      return;
    }

    navigation.navigate('EmailAuth');
  }

  return (
    <OnboardingScreen title={t('gdpr.title')} description={t('gdpr.description')}>
      <PrimaryButton
        label={t('common.acceptContinue')}
        onPress={continueAfterGdpr}
      />
    </OnboardingScreen>
  );
}
