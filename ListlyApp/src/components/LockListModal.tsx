import { useCallback, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useResetOnOpen } from '../hooks/useResetOnOpen';
import { isWrongPassphrase } from '../utils/vaultCrypto';
import { MIN_PASSPHRASE_LENGTH, VAULT_MODES, type VaultMode } from '../constants/types';
import { BUTTON_BORDER_RADIUS, fieldBorderColor, MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import { ICONS, ICON_SIZES } from '../constants/icons';
import FormField from './FormField';
import FieldError from './FieldError';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  visible: boolean;
  hasPhotos: boolean;
  mode?: VaultMode;
  onCancel: () => void;
  onConfirm: (passphrase: string, currentPassphrase: string) => void | Promise<void>;
}

export default function LockListModal({ visible, hasPhotos, mode = VAULT_MODES.lock, onCancel, onConfirm }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const [passphrase, setPassphrase] = useState('');
  const [current, setCurrent] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useResetOnOpen(
    visible,
    useCallback(() => {
      setPassphrase('');
      setCurrent('');
      setConfirmValue('');
      setAcknowledged(false);
      setError(null);
      setBusy(false);
    }, []),
  );

  const submit = async () => {
    if (mode === VAULT_MODES.change && current.length === 0) {
      setError(labels.vault_wrong_current);
      return;
    }
    if (passphrase.length < MIN_PASSPHRASE_LENGTH) {
      setError(labels.vault_passphrase_too_short);
      return;
    }
    if (passphrase !== confirmValue) {
      setError(labels.vault_passphrase_mismatch);
      return;
    }
    if (!acknowledged) {
      setError(labels.vault_warning_required);
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await onConfirm(passphrase, current);
    } catch (err) {
      setError(
        mode === VAULT_MODES.change && isWrongPassphrase(err)
          ? labels.vault_wrong_current
          : labels.error_generic,
      );
      setBusy(false);
    }
  };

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

  // Photos are not encrypted in v1, so a plaintext list that contains photos
  // cannot be locked. Changing the passphrase of an already-locked list is never
  // blocked (a locked list cannot hold photos, and a legacy one should still be
  // able to rotate its passphrase).
  const blockedByPhotos = hasPhotos && mode === VAULT_MODES.lock;

  return (
    <ModalShell
      visible={visible}
      onClose={onCancel}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader
        icon={mode === VAULT_MODES.change ? ICONS.key : ICONS.lock}
        title={mode === VAULT_MODES.change ? labels.list_change_passphrase_title : labels.list_lock_title}
      />
      {blockedByPhotos ? (
        <Text style={[styles.message, { color: c.red, fontSize: fs(TYPE_SCALE.body) }]}>
          {labels.vault_photos_not_allowed}
        </Text>
      ) : (
        <>
          <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.label) }]}>
            {mode === VAULT_MODES.change ? labels.list_change_passphrase_title : labels.list_lock_message}
          </Text>
          {mode === VAULT_MODES.change ? (
            <FormField label={labels.vault_current_passphrase_label} style={styles.field}>
              <TextInput
                style={fieldStyle(currentInvalid)}
                value={current}
                onChangeText={setCurrent}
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
              onChangeText={setPassphrase}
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
              onChangeText={setConfirmValue}
              secureTextEntry
              autoCapitalize="none"
              accessibilityLabel={labels.vault_passphrase_confirm}
            />
          </FormField>
          <TouchableOpacity
            style={styles.checkRow}
            onPress={() => setAcknowledged(prev => !prev)}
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
      )}
      <ModalFooter
        cancelLabel={labels.common_cancel}
        confirmLabel={blockedByPhotos ? undefined : mode === VAULT_MODES.change ? labels.list_change_passphrase_confirm : labels.list_lock_confirm}
        onCancel={onCancel}
        onConfirm={() => void submit()}
        confirmDisabled={busy || blockedByPhotos}
      />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  message: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
    marginTop: 8,
  },
  field: {
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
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
