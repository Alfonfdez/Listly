import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, fieldSurface } from '../componentStyles';
import ConfirmModal from '../ConfirmModal';
import { ICONS } from '../../constants/icons';
import type { IconName } from '../../constants/types';
import type { ModalTone } from '../ModalHeader';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  hint: string;
  confirmationText: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  /** The deletion is running: spinner, no cancel, no dismiss. */
  busy?: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
}

export default function ConfirmWithTextModal({
  visible,
  title,
  message,
  hint,
  confirmationText,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  busy = false,
  icon = ICONS.warning,
  iconTone = 'warning',
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (visible) setTyped('');
  }, [visible]);

  const matches = typed.trim() === confirmationText;

  if (!visible) return null;

  return (
    <ConfirmModal
      visible={visible}
      title={title}
      message={message}
      cancelLabel={cancelLabel}
      confirmLabel={confirmLabel}
      destructive
      confirmDisabled={!matches}
      busy={busy}
      icon={icon}
      iconTone={iconTone}
      onCancel={onCancel}
      onConfirm={() => {
        if (matches) onConfirm();
      }}
    >
      <View style={styles.field}>
        <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>{hint}</Text>
        <TextInput
          value={typed}
          onChangeText={setTyped}
          editable={!busy}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder={confirmationText}
          placeholderTextColor={c.textSecondary}
          style={[
            styles.input,
            fieldSurface(c),
            { color: c.text, fontSize: fs(TYPE_SCALE.control) },
          ]}
          accessibilityLabel={hint}
        />
      </View>
    </ConfirmModal>
  );
}

const FIELD_TOP_MARGIN = 12;
const FIELD_GAP = 8;

const styles = StyleSheet.create({
  field: {
    marginTop: FIELD_TOP_MARGIN,
    gap: FIELD_GAP,
  },
  hint: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
