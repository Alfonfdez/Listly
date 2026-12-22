import { type ReactNode, type RefObject } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MODAL_PADDING, MODAL_SIZES } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader, { type ModalTone } from './ModalHeader';
import { ICONS } from '../constants/icons';
import { MODAL_TONES, type IconName } from '../constants/types';
import { SPACING } from '../constants/layout';

export { PickerRow, pickerStyles } from './PickerRow';

interface PickerModalProps {
  visible: boolean;
  icon?: IconName;
  iconTone?: ModalTone;
  title: string;
  subtitle?: string;
  onClose: () => void;
  /** Optional content fixed below the header, outside the scrollable list. */
  top?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  scrollStyle?: StyleProp<ViewStyle>;
  scrollRef?: RefObject<ScrollView | null>;
  onScrollLayout?: (event: LayoutChangeEvent) => void;
  onScrollContentSizeChange?: (width: number, height: number) => void;
}

export function PickerModal({
  visible,
  icon = ICONS.list,
  iconTone = MODAL_TONES.primary,
  title,
  subtitle,
  onClose,
  top,
  children,
  footer,
  scrollStyle,
  scrollRef,
  onScrollLayout,
  onScrollContentSizeChange,
}: PickerModalProps) {
  return (
    <ModalShell
      visible={visible}
      onClose={onClose}
      maxWidth={MODAL_SIZES.default}
      padding={MODAL_PADDING.default}
    >
      <ModalHeader icon={icon} tone={iconTone} title={title} subtitle={subtitle} />
      {top ? <View style={styles.top}>{top}</View> : null}
      <ScrollView
        ref={scrollRef}
        style={[styles.scroll, top ? styles.scrollAfterTop : null, scrollStyle]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onLayout={onScrollLayout}
        onContentSizeChange={onScrollContentSizeChange}
      >
        {children}
      </ScrollView>
      {footer}
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  top: {
    marginTop: SPACING.md,
  },
  scroll: {
    marginTop: SPACING.md,
    flexGrow: 0,
  },
  scrollAfterTop: {
    marginTop: 0,
  },
});
