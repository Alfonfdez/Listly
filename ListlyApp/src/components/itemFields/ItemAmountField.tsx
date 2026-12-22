import { TextInput, type StyleProp, type TextStyle } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { useLabels } from '../../hooks/useLabels';
import { TYPE_SCALE } from '../../constants/typography';
import { itemInputStyles } from './itemFieldStyles';

interface ItemAmountFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  style: StyleProp<TextStyle>;
}

export function ItemAmountField({ value, onChangeText, onFocus, onBlur, style }: ItemAmountFieldProps) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      onFocus={onFocus}
      onBlur={onBlur}
      keyboardType="decimal-pad"
      placeholder={labels.item_amount_label}
      placeholderTextColor={c.textSecondary}
      style={[itemInputStyles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }, style]}
      accessibilityLabel={labels.item_amount_label}
    />
  );
}
