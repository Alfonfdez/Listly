import { StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { VAULT_MODES, type VaultMode } from '../constants/types';
import { FIELD_BOX, fieldBorderColor } from './componentStyles';
import FormField from './FormField';
import FieldError from './FieldError';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  mode: VaultMode;
  current: string;
  onCurrentChange: (text: string) => void;
  passphrase: string;
  onPassphraseChange: (text: string) => void;
  confirmValue: string;
  onConfirmChange: (text: string) => void;
  acknowledged: boolean;
  onToggleAcknowledged: () => void;
  error: string | null;
}

/** Passphrase fields, acknowledgement checkbox and error for the lock modal. */
export default function LockListFields({
  mode,
  current,
  onCurrentChange,
  passphrase,
  onPassphraseChange,
  confirmValue,
  onConfirmChange,
  acknowledged,
  onToggleAcknowledged,
  error,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const fieldStyle = (invalid: boolean) => [
    styles.input,
    {
      backgroundColor: c.background,
      borderColor: fieldBorderColor(c, invalid),
      color: c.text,
      fontSize: fs(TYPE_SCALE.control),
    },
  ];
  const currentInvalid = error === labels.vault_wrong_current;
  const confirmInvalid = error === labels.vault_passphrase_mismatch;
  const passphraseInvalid = error === labels.vault_passphrase_too_short;

  return (
    <>
      {mode === VAULT_MODES.change ? (
        <FormField label={labels.vault_current_passphrase_label} style={styles.field}>
          <TextInput
            style={fieldStyle(currentInvalid)}
            value={current}
            onChangeText={onCurrentChange}
            secureTextEntry
            autoCapitalize="none"
            accessibilityLabel={labels.vault_current_passphrase_label}
          />
        </FormField>
      ) : null}
      <FormField label={labels.vault_passphrase_label} style={styles.field}>
        <TextInput
          style={fieldStyle(passphraseInvalid)}
          value={passphrase}
          onChangeText={onPassphraseChange}
          placeholder={labels.vault_passphrase_hint}
          placeholderTextColor={c.textSecondary}
          secureTextEntry
          autoCapitalize="none"
          accessibilityLabel={labels.vault_passphrase_label}
        />
      </FormField>
      <FormField label={labels.vault_passphrase_confirm} style={styles.field}>
        <TextInput
          style={fieldStyle(confirmInvalid)}
          value={confirmValue}
          onChangeText={onConfirmChange}
          secureTextEntry
          autoCapitalize="none"
          accessibilityLabel={labels.vault_passphrase_confirm}
        />
      </FormField>
      <TouchableOpacity
        style={styles.checkRow}
        onPress={onToggleAcknowledged}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: acknowledged }}
        accessibilityLabel={labels.vault_unrecoverable_warning}
      >
        <Ionicons
          name={acknowledged ? ICONS.checkboxFilled : ICONS.squareOutline}
          size={ICON_SIZES.md}
          color={acknowledged ? c.primary : c.textSecondary}
        />
        <Text style={[styles.checkText, { color: c.text, fontSize: fs(TYPE_SCALE.label) }]}>
          {labels.vault_unrecoverable_warning}
        </Text>
      </TouchableOpacity>
      <FieldError message={error} style={styles.error} />
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: 12,
  },
  input: {
    ...FIELD_BOX,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
  },
  checkText: {
    flex: 1,
    fontWeight: FONT_WEIGHT.medium,
  },
  error: {
    marginTop: 8,
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.semibold,
  },
});
