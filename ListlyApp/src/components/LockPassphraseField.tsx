import { StyleSheet, TextInput } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { FIELD_BOX, fieldBorderColor } from './componentStyles';
import FormField from './FormField';
import { TYPE_SCALE } from '../constants/typography';
import { SPACING } from '../constants/layout';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  invalid?: boolean;
  placeholder?: string;
}

/** Secure passphrase input used by the lock list modal. */
export default function LockPassphraseField({
  label,
  value,
  onChangeText,
  invalid = false,
  placeholder,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <FormField label={label} style={styles.field}>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: c.background,
            borderColor: fieldBorderColor(c, invalid),
            color: c.text,
            fontSize: fs(TYPE_SCALE.control),
          },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        secureTextEntry
        autoCapitalize="none"
        accessibilityLabel={label}
      />
    </FormField>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: SPACING.md,
  },
  input: {
    ...FIELD_BOX,
  },
});
