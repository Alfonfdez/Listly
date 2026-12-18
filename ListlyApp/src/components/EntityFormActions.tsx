import { Pressable, StyleSheet, Text } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, DISABLED_STYLE, PRESSED_STYLE } from './componentStyles';
import EntityFormOutlineButton from './EntityFormOutlineButton';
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
  const hasDelete = Boolean(deleteLabel && onDelete);

  return (
    <>
      {hasDelete && deleteLabel && onDelete ? (
        <EntityFormOutlineButton
          label={deleteLabel}
          tone="danger"
          marginTop={28}
          onPress={onDelete}
        />
      ) : null}

      {secondaryActions?.map(action => (
        <EntityFormOutlineButton
          key={action.key}
          label={action.label}
          tone={action.tone ?? 'primary'}
          marginTop={hasDelete ? 12 : 28}
          onPress={action.onPress}
        />
      ))}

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
});
