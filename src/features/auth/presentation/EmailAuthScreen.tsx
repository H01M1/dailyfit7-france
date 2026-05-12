import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { OnboardingScreen } from '../../../shared/ui/OnboardingScreen';
import { PrimaryButton } from '../../../shared/ui/PrimaryButton';
import { appTheme } from '../../../theme/theme';
import { useMockAuth } from '../application/MockAuthProvider';
import {
  initializeSupabase,
  signInWithAppleIdentityToken,
  signInWithEmail as signInWithSupabaseEmail,
  signUpWithEmail as signUpWithSupabaseEmail,
} from '../infrastructure/supabaseAuthService';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailAuth'>;

type CopyKey =
  | 'appleError'
  | 'appleUnavailable'
  | 'createAccount'
  | 'confirmEmail'
  | 'genericError'
  | 'invalidEmail'
  | 'invalidPassword'
  | 'loading'
  | 'passwordLabel'
  | 'passwordPlaceholder'
  | 'signIn';

function copyFor(locale: Locale, type: CopyKey) {
  const copy: Record<CopyKey, Record<Locale, string>> = {
    appleError: {
      en: 'Unable to continue with Apple.',
      fr: 'Impossible de continuer avec Apple.',
      ja: 'Appleで続けることができませんでした。',
    },
    appleUnavailable: {
      en: 'Apple sign-in is available on iPhone.',
      fr: 'La connexion Apple est disponible sur iPhone.',
      ja: 'AppleログインはiPhoneで利用できます。',
    },
    confirmEmail: {
      en: 'Please check your email to confirm your account.',
      fr: 'Veuillez vérifier votre email pour confirmer votre compte.',
      ja: 'メールを確認してアカウントを承認してください。',
    },
    createAccount: {
      en: 'Create account',
      fr: 'Créer un compte',
      ja: 'アカウント作成',
    },
    genericError: {
      en: 'Unable to sign in.',
      fr: 'Impossible de se connecter.',
      ja: 'ログインできませんでした。',
    },
    invalidEmail: {
      en: 'Please enter a valid email address.',
      fr: 'Veuillez entrer une adresse email valide.',
      ja: '有効なメールアドレスを入力してください。',
    },
    invalidPassword: {
      en: 'Please enter at least 6 characters.',
      fr: 'Veuillez entrer au moins 6 caractères.',
      ja: '6文字以上入力してください。',
    },
    loading: {
      en: 'Sending...',
      fr: 'Envoi...',
      ja: '送信中...',
    },
    passwordLabel: {
      en: 'Password',
      fr: 'Mot de passe',
      ja: 'パスワード',
    },
    passwordPlaceholder: {
      en: 'At least 6 characters',
      fr: 'Au moins 6 caractères',
      ja: '6文字以上',
    },
    signIn: {
      en: 'Sign in',
      fr: 'Se connecter',
      ja: 'ログイン',
    },
  };

  return copy[type][locale];
}

export function EmailAuthScreen({ navigation }: Props) {
  const { signInWithEmail } = useMockAuth();
  const { locale, t } = useI18n();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isAppleAvailable, setIsAppleAvailable] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function checkAppleAvailability() {
      if (Platform.OS !== 'ios') {
        return;
      }

      const available = await AppleAuthentication.isAvailableAsync();
      if (isMounted) {
        setIsAppleAvailable(available);
      }
    }

    void checkAppleAvailability();

    return () => {
      isMounted = false;
    };
  }, []);

  function localizedCopy(type: CopyKey) {
    return copyFor(locale, type);
  }

  function isValidEmail(value: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function isValidPassword(value: string) {
    return value.length >= 6;
  }

  async function submitEmailPassword(mode: 'signIn' | 'signUp') {
    if (isLoading) {
      return;
    }

    const normalizedEmail = email.trim();

    if (!isValidEmail(normalizedEmail)) {
      setStatusMessage('');
      setErrorMessage(localizedCopy('invalidEmail'));
      return;
    }

    if (!isValidPassword(password)) {
      setStatusMessage('');
      setErrorMessage(localizedCopy('invalidPassword'));
      return;
    }

    setIsLoading(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      await initializeSupabase();
      const result =
        mode === 'signUp'
          ? await signUpWithSupabaseEmail(normalizedEmail, password)
          : await signInWithSupabaseEmail(normalizedEmail, password);

      if (result.session) {
        signInWithEmail(result.session.user.email, result.session.user.id);
        navigation.navigate('ProfileSetup');
        return;
      }

      setStatusMessage(localizedCopy('confirmEmail'));
    } catch (error) {
      console.log(`[Auth] email screen auth failure: ${error instanceof Error ? error.message : 'unknown error'}`);
      setErrorMessage(localizedCopy('genericError'));
    } finally {
      setIsLoading(false);
    }
  }

  async function submitAppleSignIn() {
    if (isLoading) {
      return;
    }

    setIsLoading(true);
    setStatusMessage('');
    setErrorMessage('');

    try {
      await initializeSupabase();
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error('Apple did not return an identity token.');
      }

      // Apple returns email/fullName only on the first successful authorization.
      const result = await signInWithAppleIdentityToken(credential.identityToken);
      signInWithEmail(result.session.user.email || credential.email || 'Apple user', result.session.user.id);
      navigation.navigate('ProfileSetup');
    } catch (error) {
      const code = typeof error === 'object' && error && 'code' in error ? String(error.code) : '';
      if (code !== 'ERR_REQUEST_CANCELED') {
        console.log(`[Auth] Apple sign-in screen failure: ${error instanceof Error ? error.message : 'unknown error'}`);
        setErrorMessage(localizedCopy('appleError'));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <OnboardingScreen title={t('auth.title')} description={t('auth.description')}>
      {Platform.OS === 'ios' && isAppleAvailable ? (
        <AppleAuthentication.AppleAuthenticationButton
          buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
          buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
          cornerRadius={10}
          onPress={() => void submitAppleSignIn()}
          style={styles.appleButton}
        />
      ) : Platform.OS === 'ios' ? (
        <Text style={styles.status}>{localizedCopy('appleUnavailable')}</Text>
      ) : null}

      <View style={styles.field}>
        <Text style={styles.label}>{t('auth.emailLabel')}</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          inputMode="email"
          onChangeText={setEmail}
          placeholder={t('auth.emailExample')}
          placeholderTextColor={appTheme.colors.mutedText}
          style={styles.input}
          value={email}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>{localizedCopy('passwordLabel')}</Text>
        <TextInput
          autoCapitalize="none"
          autoComplete="password"
          onChangeText={setPassword}
          placeholder={localizedCopy('passwordPlaceholder')}
          placeholderTextColor={appTheme.colors.mutedText}
          secureTextEntry
          style={styles.input}
          value={password}
        />
      </View>
      {statusMessage ? <Text style={styles.status}>{statusMessage}</Text> : null}
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      <PrimaryButton
        label={isLoading ? localizedCopy('loading') : localizedCopy('signIn')}
        onPress={() => void submitEmailPassword('signIn')}
      />
      <PrimaryButton
        label={isLoading ? localizedCopy('loading') : localizedCopy('createAccount')}
        onPress={() => void submitEmailPassword('signUp')}
      />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: appTheme.spacing.sm,
  },
  label: {
    ...appTheme.typography.body,
    color: appTheme.colors.text,
    fontWeight: '700',
  },
  input: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    color: appTheme.colors.text,
    fontSize: 20,
    minHeight: 64,
    paddingHorizontal: appTheme.spacing.md,
  },
  status: {
    color: appTheme.colors.primaryStrong,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
    textAlign: 'center',
  },
  error: {
    color: appTheme.colors.warning,
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 25,
    textAlign: 'center',
  },
  appleButton: {
    alignSelf: 'stretch',
    height: 60,
    minHeight: 60,
  },
});
