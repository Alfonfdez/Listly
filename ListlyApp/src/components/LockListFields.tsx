import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { VAULT_MODES, type VaultMode } from '../constants/types';
import LockPassphraseField from './LockPassphraseField';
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

  const currentInvalid = error === labels.vault_wrong_current;
  const confirmInvalid = error === labels.vault_passphrase_mismatch;
  const passphraseInvalid = error === labels.vault_passphrase_too_short;

  return (
    <>
      {mode === VAULT_MODES.change ? (
        <LockPassphraseField
          label={labels.vault_current_passphrase_label}
          value={current}
          onChangeText={onCurrentChange}
          invalid={currentInvalid}
        />
      ) : null}
      <LockPassphraseField
        label={labels.vault_passphrase_label}
        value={passphrase}
        onChangeText={onPassphraseChange}
        invalid={passphraseInvalid}
        placeholder={labels.vault_passphrase_hint}
      />
      <LockPassphraseField
        label={labels.vault_passphrase_confirm}
        value={confirmValue}
        onChangeText={onConfirmChange}
        invalid={confirmInvalid}
      />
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
