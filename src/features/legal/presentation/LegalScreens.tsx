import { StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../../application/navigation/routes';
import { useI18n } from '../../../i18n/I18nProvider';
import type { Locale } from '../../../i18n/translations';
import { AppScreen } from '../../../shared/ui/AppScreen';
import { SecondaryButton } from '../../../shared/ui/SecondaryButton';
import { appTheme } from '../../../theme/theme';

type PrivacyPolicyProps = NativeStackScreenProps<RootStackParamList, 'PrivacyPolicy'>;
type TermsProps = NativeStackScreenProps<RootStackParamList, 'Terms'>;
type DataPrivacyProps = NativeStackScreenProps<RootStackParamList, 'DataPrivacy'>;

function commonCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      back: 'Retour',
      legalTodo: 'Texte provisoire. Une revue juridique finale est nécessaire avant publication.',
    };
  }

  if (locale === 'ja') {
    return {
      back: '戻る',
      legalTodo: '仮の内容です。公開前に最終的な法務確認が必要です。',
    };
  }

  return {
    back: 'Back',
    legalTodo: 'Placeholder only. Final legal review is required before release.',
  };
}

function privacyCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      title: 'Politique de confidentialité',
      body: [
        'DailyFit7 prépare une politique de confidentialité claire pour expliquer les données utilisées.',
        'Les données de profil et de progression doivent être décrites avec précision avant la sortie.',
      ],
    };
  }

  if (locale === 'ja') {
    return {
      title: 'プライバシーポリシー',
      body: [
        'DailyFit7では、利用するデータを分かりやすく説明する準備をしています。',
        '公開前に、プロフィールと進捗データの扱いを正確に記載します。',
      ],
    };
  }

  return {
    title: 'Privacy Policy',
    body: [
      'DailyFit7 is preparing a clear privacy policy to explain what data is used.',
      'Profile and progress data handling must be described accurately before release.',
    ],
  };
}

function termsCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      title: 'Conditions d’utilisation',
      body: [
        'DailyFit7 propose des exercices de bien-être général.',
        'Les conditions finales devront couvrir l’utilisation de l’app, les abonnements et les limites de responsabilité.',
      ],
    };
  }

  if (locale === 'ja') {
    return {
      title: '利用規約',
      body: [
        'DailyFit7は一般的なウェルネス運動を提供します。',
        '正式版では、アプリ利用、サブスクリプション、免責事項を確認して記載します。',
      ],
    };
  }

  return {
    title: 'Terms of Use',
    body: [
      'DailyFit7 offers general wellness exercises.',
      'Final terms must cover app use, subscriptions, and liability limits before release.',
    ],
  };
}

function dataPrivacyCopy(locale: Locale) {
  if (locale === 'fr') {
    return {
      title: 'Données et confidentialité',
      sections: [
        {
          title: 'Ce que nous enregistrons',
          items: [
            'email et identifiant utilisateur',
            'profil: âge, sexe, poids, taille, objectif, confort, mobilité, moment préféré',
            'séances terminées et scores des 7 catégories',
            'messages de retour et email optionnel',
            'choix publicitaire/confidentialité',
          ],
        },
        {
          title: 'Ce qui reste privé',
          items: [
            'IMC calculé localement',
            'âge, sexe, poids, taille et informations de forme physique',
            'ces informations ne sont pas incluses dans le partage de progrès',
          ],
        },
        {
          title: 'À retenir',
          items: [
            'Évitez d’écrire des informations médicales sensibles dans les retours.',
            'La caméra n’est pas utilisée dans ce MVP.',
          ],
        },
      ],
    };
  }

  if (locale === 'ja') {
    return {
      title: 'データとプライバシー',
      sections: [
        {
          title: '保存するもの',
          items: [
            'メールアドレスとユーザーID',
            'プロフィール: 年齢、性別、体重、身長、目標、強度、移動レベル、希望時間',
            '完了した運動と7カテゴリのスコア',
            'フィードバック内容と任意のメール',
            '広告/プライバシーの選択',
          ],
        },
        {
          title: '非公開にするもの',
          items: [
            'BMIは端末内で計算します',
            '年齢、性別、体重、身長、運動情報',
            'これらは進捗共有に含めません',
          ],
        },
        {
          title: 'お願い',
          items: [
            'フィードバックには病気などの個人情報をできるだけ書かないでください。',
            'このMVPではカメラを使用しません。',
          ],
        },
      ],
    };
  }

  return {
    title: 'Data & Privacy',
    sections: [
      {
        title: 'What we save',
        items: [
          'email and auth user id',
          'profile: age, sex, weight, height, goal, comfort, mobility, preferred time',
          'completed workout sessions and 7 category scores',
          'feedback messages and optional feedback email',
          'ad/privacy consent choice',
        ],
      },
      {
        title: 'What stays private',
        items: [
          'BMI is calculated locally',
          'age, sex, weight, height, and fitness information',
          'these details are not included in progress sharing',
        ],
      },
      {
        title: 'Reminder',
        items: [
          'Please avoid writing sensitive medical details in feedback.',
          'Camera is not used in this MVP.',
        ],
      },
    ],
  };
}

export function PrivacyPolicyScreen({ navigation }: PrivacyPolicyProps) {
  const { locale } = useI18n();
  const copy = privacyCopy(locale);
  const common = commonCopy(locale);

  return <LegalPlaceholder title={copy.title} body={copy.body} todo={common.legalTodo} onBack={() => navigation.goBack()} backLabel={common.back} />;
}

export function TermsScreen({ navigation }: TermsProps) {
  const { locale } = useI18n();
  const copy = termsCopy(locale);
  const common = commonCopy(locale);

  return <LegalPlaceholder title={copy.title} body={copy.body} todo={common.legalTodo} onBack={() => navigation.goBack()} backLabel={common.back} />;
}

export function DataPrivacyScreen({ navigation }: DataPrivacyProps) {
  const { locale } = useI18n();
  const copy = dataPrivacyCopy(locale);
  const common = commonCopy(locale);

  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{copy.title}</Text>
        <Text style={styles.todo}>{common.legalTodo}</Text>
      </View>
      {copy.sections.map((section) => (
        <View key={section.title} style={styles.card}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          {section.items.map((item) => (
            <Text key={item} style={styles.item}>• {item}</Text>
          ))}
        </View>
      ))}
      <SecondaryButton label={common.back} onPress={() => navigation.goBack()} />
    </AppScreen>
  );
}

function LegalPlaceholder({
  backLabel,
  body,
  onBack,
  title,
  todo,
}: {
  backLabel: string;
  body: string[];
  onBack: () => void;
  title: string;
  todo: string;
}) {
  return (
    <AppScreen>
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.todo}>{todo}</Text>
      </View>
      <View style={styles.card}>
        {body.map((line) => (
          <Text key={line} style={styles.body}>{line}</Text>
        ))}
      </View>
      <SecondaryButton label={backLabel} onPress={onBack} />
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  title: {
    color: appTheme.colors.text,
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 35,
  },
  todo: {
    color: appTheme.colors.primaryStrong,
    fontSize: 16,
    fontWeight: '900',
    lineHeight: 23,
  },
  card: {
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.md,
    borderWidth: 1,
    gap: appTheme.spacing.sm,
    padding: appTheme.spacing.lg,
  },
  sectionTitle: {
    color: appTheme.colors.text,
    fontSize: 21,
    fontWeight: '900',
    lineHeight: 28,
  },
  body: {
    color: appTheme.colors.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 26,
  },
  item: {
    color: appTheme.colors.text,
    fontSize: 17,
    fontWeight: '700',
    lineHeight: 25,
  },
});
