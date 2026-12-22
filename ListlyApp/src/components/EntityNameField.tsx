import { StyleSheet, TextInput } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { SPACING, FORM_INPUT_HEIGHT } from '../constants/layout';
import { FIELD_BOX, fieldBorderColor } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import CharCounter from './CharCounter';
import FormField from './FormField';

interface Props {
  label: string;
  value: string;
  maxLength: number;
  error: string | null;
  invalid: boolean;
  onChangeText: (value: string) => void;
  onBlur: () => void;
}

/** Entity form name field with counter, error state and fixed input metrics. */
export default function EntityNameField({
  label,
  value,
  maxLength,
  error,
  invalid,
  onChangeText,
  onBlur,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  const inputStyle = {
    // Single-line: a fixed height stops pasted multi-line text from growing it.
    height: FORM_INPUT_HEIGHT,
    ...FIELD_BOX,
    backgroundColor: c.surface,
    borderColor: c.border,
    color: c.text,
    fontSize: fs(TYPE_SCALE.control),
  };

  return (
    <FormField
      label={label}
      right={<CharCounter current={value.length} max={maxLength} />}
      error={error}
      style={styles.field}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onBlur={onBlur}
        maxLength={maxLength}
        placeholder={label}
        placeholderTextColor={c.textSecondary}
        style={[inputStyle, { borderColor: fieldBorderColor(c, invalid) }]}
        accessibilityLabel={label}
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: SPACING.lg,
  },
});
