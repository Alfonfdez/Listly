import { TextInput, type StyleProp, type TextStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { MAX_ITEM_NAME_LENGTH } from '../../constants/types';
import { EDIT_ITEM_NAME_LINES } from '../../constants/layout';
import CharCounter from '../CharCounter';
import { toSingleLine } from '../../utils/text';
import { TYPE_SCALE } from '../../constants/typography';
import { itemInputStyles } from './itemFieldStyles';

interface ItemNameFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  accessibilityLabel: string;
  style: StyleProp<TextStyle>;
  returnKeyType?: 'done';
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  // Edit modal: a 2-line name with internal vertical scrolling. The add bar
  // keeps the single-line input so Enter can still submit.
  multiline?: boolean;
  /** The label row can host the counter instead (FormField `right`). */
  showCounter?: boolean;
  /** Read by screen readers after the label; not rendered. */
  accessibilityHint?: string;
}

export function ItemNameField({
  value,
  onChangeText,
  placeholder,
  accessibilityLabel,
  style,
  returnKeyType,
  onSubmitEditing,
  autoFocus,
  multiline = false,
  showCounter = true,
  accessibilityHint,
}: ItemNameFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <>
      <TextInput
        value={value}
        onChangeText={text => onChangeText(toSingleLine(text))}
        maxLength={MAX_ITEM_NAME_LENGTH}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        autoFocus={autoFocus}
        multiline={multiline}
        numberOfLines={multiline ? EDIT_ITEM_NAME_LINES : undefined}
        textAlignVertical={multiline ? 'top' : undefined}
        scrollEnabled={multiline ? true : undefined}
        style={[itemInputStyles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
      />
      {showCounter ? <CharCounter current={value.length} max={MAX_ITEM_NAME_LENGTH} /> : null}
    </>
  );
}
