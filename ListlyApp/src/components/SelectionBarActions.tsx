import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { SELECTION_BAR_GAP } from '../utils/selectionBar';
import { STACKED_COLUMN } from './componentStyles';
import type { IconName } from '../constants/types';
import { ICONS } from '../constants/icons';
import SelectionActionButton from './SelectionActionButton';

interface Props {
  disabled: boolean;
  compact: boolean;
  stacked: boolean;
  measure: (index: number) => (event: LayoutChangeEvent) => void;
  onRowLayout: (event: LayoutChangeEvent) => void;
  deleteLabel: string;
  deleteAccessibilityLabel?: string;
  onDelete: () => void;
  cancelLabel: string;
  cancelAccessibilityLabel?: string;
  onCancel: () => void;
  onPin?: () => void;
  pinLabel?: string;
  pinIcon?: IconName;
  pinAccessibilityLabel?: string;
}

/** Delete, optional pin and cancel buttons for the selection action bar. */
export default function SelectionBarActions({
  disabled,
  compact,
  stacked,
  measure,
  onRowLayout,
  deleteLabel,
  deleteAccessibilityLabel,
  onDelete,
  cancelLabel,
  cancelAccessibilityLabel,
  onCancel,
  onPin,
  pinLabel,
  pinIcon = ICONS.star,
  pinAccessibilityLabel,
}: Props) {
  const { activeColors: c } = useConfig();
  const buttonStyles = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;
  const firstSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : styles.safeStart;
  const secondSafe = stacked ? styles.buttonStacked : compact ? styles.buttonFill : null;

  return (
    <View
      testID="selection-actions"
      style={[styles.actions, stacked && styles.actionsStacked]}
      onLayout={onRowLayout}
    >
      <SelectionActionButton
        label={deleteLabel}
        accessibilityLabel={deleteAccessibilityLabel ?? deleteLabel}
        icon={ICONS.delete}
        iconColor={disabled ? c.textSecondary : c.background}
        textColor={disabled ? c.textSecondary : c.background}
        borderColor={disabled ? c.border : c.red}
        backgroundColor={disabled ? undefined : c.red}
        disabled={disabled}
        style={buttonStyles}
        onPress={onDelete}
        onLayout={measure(0)}
      />
      {onPin ? (
        <SelectionActionButton
          label={pinLabel ?? ''}
          accessibilityLabel={pinAccessibilityLabel ?? pinLabel ?? ''}
          icon={pinIcon}
          iconColor={disabled ? c.textSecondary : c.star}
          textColor={disabled ? c.textSecondary : c.text}
          borderColor={c.border}
          disabled={disabled}
          style={firstSafe}
          onPress={onPin}
          onLayout={measure(1)}
        />
      ) : null}
      <SelectionActionButton
        label={cancelLabel}
        accessibilityLabel={cancelAccessibilityLabel ?? cancelLabel}
        icon={ICONS.close}
        iconColor={c.textSecondary}
        textColor={c.text}
        borderColor={c.border}
        style={onPin ? secondSafe : firstSafe}
        onPress={onCancel}
        onLayout={measure(onPin ? 2 : 1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: SELECTION_BAR_GAP,
    marginTop: 12,
  },
  actionsStacked: {
    ...STACKED_COLUMN,
  },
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
