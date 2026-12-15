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
  message: string;
  closeLabel: string;
  onClose: () => void;
  icon?: IconName;
  iconTone?: ModalTone;
}

export default function InfoModal({
  visible,
  title,
  message,
  closeLabel,
  onClose,
  icon = ICONS.info,
  iconTone = 'primary',
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader icon={icon} tone={iconTone} title={title} />
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>{message}</Text>
      <ModalFooter closeLabel={closeLabel} onClose={onClose} />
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
