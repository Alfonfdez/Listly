import { type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { withAlpha } from '../utils/color';
import { ALPHA_TINT, CARD_BORDER_RADIUS, MODAL_FOOTER_GAP, MODAL_FOOTER_TOP_MARGIN, MODAL_PADDING, MODAL_SIZES, PRESSED_OPACITY, SMALL_BORDER_RADIUS } from './componentStyles';
import ModalShell from './ModalShell';
import ModalHeader, { type ModalTone } from './ModalHeader';
import { ICONS } from '../constants/icons';
import type { IconName } from '../constants/types';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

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
  iconTone = 'primary',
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
      <ScrollView style={[styles.scroll, scrollStyle]} showsVerticalScrollIndicator={false}>
        {children}
      </ScrollView>
      {footer}
    </ModalShell>
  );
}

interface PickerRowProps {
  label: string;
  selected?: boolean;
  selectedTint?: boolean;
  onPress: () => void;
  accessibilityLabel: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Optional second line under the label, e.g. what an action does. */
  description?: string;
  /** Colors the label red (destructive rows). */
  destructive?: boolean;
}

export function PickerRow({
  label,
  selected = false,
  selectedTint = false,
  onPress,
  accessibilityLabel,
  leading,
  trailing,
  style,
  description,
  destructive = false,
}: PickerRowProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        pickerStyles.row,
        { borderBottomColor: c.border },
        selected && selectedTint && { backgroundColor: withAlpha(c.primary, ALPHA_TINT) },
        style,
      ]}
      activeOpacity={PRESSED_OPACITY}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
    >
      {leading}
      <View style={pickerStyles.text}>
        <Text
          style={[
            textWeightStyles.semibold,
            { color: destructive ? c.red : selected ? c.primary : c.text, fontSize: fs(TYPE_SCALE.control) },
          ]}
          numberOfLines={2}
        >
          {label}
        </Text>
        {description ? (
          <Text
            style={[pickerStyles.description, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.caption) }]}
            numberOfLines={4}
          >
            {description}
          </Text>
        ) : null}
      </View>
      {trailing}
    </TouchableOpacity>
  );
}

export const pickerStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderRadius: SMALL_BORDER_RADIUS,
  },
  text: {
    flex: 1,
  },
  description: {
    fontWeight: FONT_WEIGHT.medium,
    marginTop: 2,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: CARD_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
  },
  leading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  leadingIconWrap: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  footer: {
    flexDirection: 'row',
    gap: MODAL_FOOTER_GAP,
    marginTop: MODAL_FOOTER_TOP_MARGIN,
  },
});

const styles = StyleSheet.create({
  scroll: {
    marginTop: 12,
    flexGrow: 0,
  },
});
