import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, DISABLED_STYLE, PRESSED_OPACITY } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { ICON_SIZES } from '../constants/icons';
import { textWeightStyles } from './textStyles';
import { VAULT_ACTION_VARIANTS, type IconName, type VaultActionVariant } from '../constants/types';

interface Props {
  label: string;
  icon: IconName;
  disabled?: boolean;
  variant?: VaultActionVariant;
  onPress: () => void;
}

export default function VaultActionButton({
  label,
  icon,
  disabled = false,
  variant = VAULT_ACTION_VARIANTS.primary,
  onPress,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const primary = variant === VAULT_ACTION_VARIANTS.primary;

  return (
    <TouchableOpacity
      style={[
        primary ? styles.button : styles.removeLink,
        primary && { backgroundColor: c.primary },
        disabled && DISABLED_STYLE,
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
    >
      <Ionicons
        name={icon}
        size={primary ? ICON_SIZES.sm : ICON_SIZES.xs}
        color={primary ? c.background : c.textSecondary}
      />
      <Text
        style={[
          primary ? textWeightStyles.semibold : textWeightStyles.medium,
          {
            color: primary ? c.background : c.textSecondary,
            fontSize: fs(primary ? TYPE_SCALE.control : TYPE_SCALE.label),
          },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
    paddingVertical: 12,
    borderRadius: BUTTON_BORDER_RADIUS,
    marginTop: 4,
  },
  removeLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    opacity: PRESSED_OPACITY,
  },
});
