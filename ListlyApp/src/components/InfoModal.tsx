import { StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader, { type ModalTone } from './ModalHeader';
import { ICONS } from '../constants/icons';
import type { IconName } from '../constants/types';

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
    <ModalShell visible={visible} onClose={onClose} maxWidth={380} padding={20}>
      <ModalHeader icon={icon} tone={iconTone} title={title} />
      <Text style={[styles.message, { color: c.textSecondary, fontSize: fs(14) }]}>{message}</Text>
      <ModalFooter closeLabel={closeLabel} onClose={onClose} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  message: {
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 8,
  },
});
