import { StyleSheet, type LayoutChangeEvent } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { SELECTION_ACTION_VARIANTS, type IconName, type SelectionActionVariant } from '../constants/types';
import { ICONS } from '../constants/icons';
import SelectionActionButton from './SelectionActionButton';

interface Props {
  variant: SelectionActionVariant;
  label: string;
  accessibilityLabel: string;
  icon?: IconName;
  disabled?: boolean;
  compact: boolean;
  stacked: boolean;
  /** Cancel buttons move to the right edge only when a pin button sits before them. */
  hasPin?: boolean;
  onPress: () => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

/** Variant-configured action button used by the selection bar. */
export default function SelectionBarActionButton({
  variant,
  label,
  accessibilityLabel,
  icon,
  disabled = false,
  compact,
  stacked,
  hasPin = false,
  onPress,
  onLayout,
}: Props) {
  const { activeColors: c } = useConfig();
  const buttonStyle = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;
  const firstSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : styles.safeStart;
  const secondSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;

  if (variant === SELECTION_ACTION_VARIANTS.delete) {
    return (
      <SelectionActionButton
        label={label}
        accessibilityLabel={accessibilityLabel}
        icon={icon ?? ICONS.delete}
        iconColor={disabled ? c.textSecondary : c.background}
        textColor={disabled ? c.textSecondary : c.background}
        borderColor={disabled ? c.border : c.red}
        backgroundColor={disabled ? undefined : c.red}
        disabled={disabled}
        style={buttonStyle}
        onPress={onPress}
        onLayout={onLayout}
      />
    );
  }

  if (variant === SELECTION_ACTION_VARIANTS.pin) {
    return (
      <SelectionActionButton
        label={label}
        accessibilityLabel={accessibilityLabel}
        icon={icon ?? ICONS.star}
        iconColor={disabled ? c.textSecondary : c.star}
        textColor={disabled ? c.textSecondary : c.text}
        borderColor={c.border}
        disabled={disabled}
        style={firstSafe}
        onPress={onPress}
        onLayout={onLayout}
      />
    );
  }

  return (
    <SelectionActionButton
      label={label}
      accessibilityLabel={accessibilityLabel}
      icon={icon ?? ICONS.close}
      iconColor={c.textSecondary}
      textColor={c.text}
      borderColor={c.border}
      style={hasPin ? secondSafe : firstSafe}
      onPress={onPress}
      onLayout={onLayout}
    />
  );
}

const styles = StyleSheet.create({
  buttonFill: {
    flex: 1,
  },
  buttonStacked: {
    alignSelf: 'stretch',
  },
  safeStart: {
    marginLeft: 'auto',
  },
});
