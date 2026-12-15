import { type ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader, { type ModalTone } from './ModalHeader';
import { MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import { ICONS } from '../constants/icons';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

interface Props {
  visible: boolean;
  title: string;
  message?: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  destructive?: boolean;
  confirmDisabled?: boolean;
  /** An action started from this modal is running: spinner, no cancel, no dismiss. */
  busy?: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
  children?: ReactNode;
}

export default function ConfirmModal({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  destructive = false,
  confirmDisabled = false,
  busy = false,
  icon,
  iconTone,
  children,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <ModalShell
      visible={visible}
      onClose={busy ? () => {} : onCancel}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader
        icon={icon ?? (destructive ? ICONS.delete : ICONS.info)}
        tone={iconTone ?? (destructive ? 'danger' : 'primary')}
        title={title}
      />
      {message ? (
        <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>{message}</Text>
      ) : null}
      {children}
      <ModalFooter
        cancelLabel={cancelLabel}
        confirmLabel={confirmLabel}
        onCancel={onCancel}
        onConfirm={onConfirm}
        destructive={destructive}
        confirmDisabled={confirmDisabled || busy}
        confirmLoading={busy}
        cancelDisabled={busy}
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
});
