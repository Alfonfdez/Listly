import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { BUTTON_BORDER_RADIUS, DISABLED_OPACITY, PRESSED_OPACITY, fieldBorderColor } from './componentStyles';
import { ICONS, ICON_SIZES } from '../constants/icons';
import FieldError from './FieldError';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

const BADGE_SIZE = 72;

interface Props {
  onUnlock: (passphrase: string) => Promise<void>;
  onRemoveLock: (passphrase: string) => Promise<void>;
  wrongPassphrase: boolean;
}

export default function VaultUnlockView({ onUnlock, onRemoveLock, wrongPassphrase }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const [passphrase, setPassphrase] = useState('');
  const [busy, setBusy] = useState(false);
  const canSubmit = passphrase.length > 0 && !busy;

  const run = async (action: (passphrase: string) => Promise<void>) => {
    if (!passphrase) return;
    setBusy(true);
    try {
      await action(passphrase);
    } catch {
      // Failures are logged by the caller; wrong passphrases are surfaced through the prop.
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={[styles.badge, { backgroundColor: c.surface }]}>
        <Ionicons name={ICONS.lockFilled} size={ICON_SIZES.hero} color={c.primary} />
      </View>
      <Text style={[styles.title, { color: c.text, fontSize: fs(TYPE_SCALE.heading) }]}>{labels.list_unlock_title}</Text>
      <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>{labels.list_unlock_hint}</Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: c.background,
            borderColor: fieldBorderColor(c, wrongPassphrase),
            color: c.text,
            fontSize: fs(TYPE_SCALE.control),
          },
        ]}
        value={passphrase}
        onChangeText={setPassphrase}
        placeholder={labels.vault_passphrase_label}
        placeholderTextColor={c.textSecondary}
        secureTextEntry
        autoCapitalize="none"
        accessibilityLabel={labels.vault_passphrase_label}
      />
      {wrongPassphrase ? (
        <FieldError message={labels.vault_wrong_passphrase} style={styles.error} />
      ) : null}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: c.primary }, !canSubmit && styles.disabled]}
        onPress={() => void run(onUnlock)}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityLabel={labels.list_unlock_action}
        accessibilityState={{ disabled: !canSubmit }}
      >
        <Ionicons name={ICONS.unlock} size={ICON_SIZES.sm} color={c.background} />
        <Text style={[styles.buttonText, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
          {labels.list_unlock_action}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.removeLink, !canSubmit && styles.disabled]}
        onPress={() => void run(onRemoveLock)}
        disabled={!canSubmit}
        accessibilityRole="button"
        accessibilityLabel={labels.list_remove_lock}
        accessibilityState={{ disabled: !canSubmit }}
      >
        <Ionicons name={ICONS.removeLock} size={ICON_SIZES.xs} color={c.textSecondary} />
        <Text style={[styles.removeText, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>
          {labels.list_remove_lock}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 24,
    paddingHorizontal: 12,
  },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontWeight: FONT_WEIGHT.bold,
  },
  hint: {
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.medium,
  },
  input: {
    alignSelf: 'stretch',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 4,
  },
  error: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
    paddingVertical: 12,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginTop: 4,
  },
  buttonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  removeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    opacity: PRESSED_OPACITY,
  },
  removeText: {
    fontWeight: FONT_WEIGHT.medium,
  },
});
