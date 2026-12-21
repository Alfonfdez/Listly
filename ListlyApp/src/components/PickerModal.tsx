import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader, { type ModalTone } from './ModalHeader';
import { ICONS } from '../constants/icons';
import { MODAL_TONES, type IconName } from '../constants/types';

export { PickerRow, pickerStyles } from './PickerRow';

interface PickerModalProps {
  visible: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  scrollStyle?: StyleProp<ViewStyle>;
}

export function PickerModal({
  visible,
  icon = ICONS.list,
  iconTone = MODAL_TONES.primary,
  title,
  subtitle,
  onClose,
  children,
  footer,
  scrollStyle,
}: PickerModalProps) {
  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader icon={icon} tone={iconTone} title={title} subtitle={subtitle} />
      <ScrollView
        style={[styles.scroll, scrollStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
      {footer}
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  scroll: {
    marginTop: 12,
    flexGrow: 0,
  },
});
