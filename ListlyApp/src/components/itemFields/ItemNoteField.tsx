import { TextInput, type StyleProp, type TextStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { MAX_ITEM_NOTE_LENGTH } from '../../constants/types';
import { TYPE_SCALE } from '../../constants/typography';
import CharCounter from '../CharCounter';
import { itemInputStyles } from './itemFieldStyles';

interface ItemNoteFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  style: StyleProp<TextStyle>;
  numberOfLines?: number;
  /** The label row can host the counter instead (FormField `right`). */
  showCounter?: boolean;
  /** Read by screen readers after the label; not rendered. */
  accessibilityHint?: string;
  /** Fired when the field gains focus (used to scroll it above the keyboard). */
  onFocus?: () => void;
}

export function ItemNoteField({
  value,
  onChangeText,
  style,
  numberOfLines,
  showCounter = true,
  accessibilityHint,
  onFocus,
}: ItemNoteFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        maxLength={MAX_ITEM_NOTE_LENGTH}
        placeholder={labels.item_note_label}
        placeholderTextColor={c.textSecondary}
        multiline
        numberOfLines={numberOfLines}
        textAlignVertical="top"
        onFocus={onFocus}
        style={[itemInputStyles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
        accessibilityLabel={labels.item_note_label}
        accessibilityHint={accessibilityHint}
      />
      {showCounter ? <CharCounter current={value.length} max={MAX_ITEM_NOTE_LENGTH} /> : null}
    </>
  );
}
