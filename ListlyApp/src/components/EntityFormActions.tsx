import { Pressable, StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, DISABLED_STYLE, PRESSED_STYLE } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

export interface SecondaryAction {
  key: string;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'warning';
}

interface Props {
  submitLabel: string;
  canSubmit: boolean;
  onSubmit: () => void | Promise<void>;
  deleteLabel?: string;
  onDelete?: () => void;
  secondaryActions?: SecondaryAction[];
}

/** Delete/secondary/submit buttons at the bottom of the entity form. */
export default function EntityFormActions({
  submitLabel,
  canSubmit,
  onSubmit,
  deleteLabel,
  onDelete,
  secondaryActions,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <>
      {deleteLabel && onDelete ? (
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [
            styles.deleteButton,
            { borderColor: c.red },
            pressed && PRESSED_STYLE,
          ]}
          accessibilityRole="button"
          accessibilityLabel={deleteLabel}
        >
          <Text style={[textWeightStyles.semibold, { color: c.red, fontSize: fs(TYPE_SCALE.control) }]}>
            {deleteLabel}
          </Text>
        </Pressable>
      ) : null}

      {secondaryActions?.map(action => {
        const toneColor = action.tone === 'warning' ? c.warning : c.primary;
        return (
          <Pressable
            key={action.key}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: toneColor, marginTop: deleteLabel && onDelete ? 12 : 28 },
              pressed && PRESSED_STYLE,
            ]}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <Text style={[textWeightStyles.semibold, { color: toneColor, fontSize: fs(TYPE_SCALE.control) }]}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}

      <Pressable
        style={({ pressed }) => [
          styles.createButton,
          { backgroundColor: c.primary },
          (!canSubmit || pressed) && PRESSED_STYLE,
          !canSubmit && DISABLED_STYLE,
        ]}
        disabled={!canSubmit}
        onPress={() => void onSubmit()}
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        accessibilityState={{ disabled: !canSubmit }}
      >
        <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
          {submitLabel}
        </Text>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  createButton: {
    marginTop: 16,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
  deleteButton: {
    marginTop: 28,
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
  secondaryButton: {
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
});
