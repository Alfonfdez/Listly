import { StyleSheet } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { VAULT_MODES, type VaultMode } from '../constants/types';
import LockPassphraseField from './LockPassphraseField';
import FieldError from './FieldError';
import VaultAcknowledgeRow from './VaultAcknowledgeRow';
import { FONT_WEIGHT } from '../constants/typography';
import { SPACING } from '../constants/layout';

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
      <VaultAcknowledgeRow
        acknowledged={acknowledged}
        onToggle={onToggleAcknowledged}
      />
      <FieldError message={error} style={styles.error} />
    </>
  );
}

const styles = StyleSheet.create({
  error: {
    marginTop: SPACING.sm,
    textAlign: 'center',
    fontWeight: FONT_WEIGHT.semibold,
  },
});
