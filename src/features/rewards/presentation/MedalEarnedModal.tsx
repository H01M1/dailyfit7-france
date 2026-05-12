import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { getMedalSvgComponent } from '../../../assets/medals/medalAssets';
import { appTheme } from '../../../theme/theme';

type MedalEarnedModalProps = {
  medalName: string;
  message: string;
  onClose: () => void;
  title: string;
  visible: boolean;
};

export function MedalEarnedModal({ medalName, message, onClose, title, visible }: MedalEarnedModalProps) {
  const MedalSvg = getMedalSvgComponent(medalName);

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <View style={styles.overlay}>
        <View style={styles.card}>
          <View style={styles.medalFrame}>
            {MedalSvg ? (
              <MedalSvg accessible accessibilityLabel={`${medalName} medal`} height={132} width={132} />
            ) : (
              <Text style={styles.fallbackText}>Medal</Text>
            )}
          </View>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonText}>Continue</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(47, 42, 45, 0.42)',
    flex: 1,
    justifyContent: 'center',
    padding: appTheme.spacing.lg,
  },
  card: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.surface,
    borderColor: appTheme.colors.border,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    gap: appTheme.spacing.md,
    maxWidth: 340,
    padding: appTheme.spacing.lg,
    width: '100%',
  },
  medalFrame: {
    alignItems: 'center',
    backgroundColor: appTheme.colors.accentLight,
    borderColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.lg,
    borderWidth: 1,
    height: 152,
    justifyContent: 'center',
    width: 152,
  },
  fallbackText: {
    color: appTheme.colors.primaryStrong,
    fontSize: 22,
    fontWeight: '900',
    lineHeight: 28,
  },
  title: {
    color: appTheme.colors.text,
    fontSize: 25,
    fontWeight: '900',
    lineHeight: 32,
    textAlign: 'center',
  },
  message: {
    color: appTheme.colors.mutedText,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 25,
    textAlign: 'center',
  },
  button: {
    alignItems: 'center',
    alignSelf: 'stretch',
    backgroundColor: appTheme.colors.primaryStrong,
    borderRadius: appTheme.radius.md,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: appTheme.spacing.lg,
  },
  buttonText: {
    color: appTheme.colors.surface,
    fontSize: 20,
    fontWeight: '900',
    lineHeight: 26,
  },
  pressed: {
    opacity: 0.86,
  },
});
