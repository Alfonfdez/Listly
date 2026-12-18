import { StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import {
  BUTTON_BORDER_RADIUS,
  BUTTON_PADDING_VERTICAL,
  DANGER_BUTTON_SIZE,
  DISABLED_STYLE,
  MIN_TAP_TARGET,
} from './componentStyles';
import { TRANSPARENT } from '../constants/themes';
import { ICONS, ICON_SIZES } from '../constants/icons';
import type { IconName } from '../constants/types';

interface Props {
  label: string;
  icon?: IconName;
  disabled?: boolean;
  stacked: boolean;
  onPress: () => void;
}

/** Icon-only destructive trigger pinned left in the modal footer. */
export default function ModalFooterDangerAction({
  label,
  icon,
  disabled,
  stacked,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();

  return (
    <TouchableOpacity
      style={[
        styles.buttonBase,
        styles.dangerButton,
        stacked && styles.dangerButtonStacked,
        { borderColor: c.red },
        disabled && DISABLED_STYLE,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Ionicons name={icon ?? ICONS.delete} size={ICON_SIZES.md} color={c.red} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    paddingVertical: BUTTON_PADDING_VERTICAL,
    borderRadius: BUTTON_BORDER_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: TRANSPARENT,
  },
  dangerButton: {
    width: DANGER_BUTTON_SIZE,
    minHeight: MIN_TAP_TARGET,
    alignSelf: 'stretch',
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  dangerButtonStacked: {
    width: '100%',
  },
});
