import { StyleSheet, Text, TextInput, View } from 'react-native';
import { useConfig } from '../../context/ConfigContext';
import { useFontSize } from '../../hooks/useFontSize';
import { FIELD_BOX, fieldSurface } from '../componentStyles';
import { SPACING } from '../../constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../constants/typography';

interface Props {
  hint: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  editable: boolean;
}

const FIELD_TOP_MARGIN = SPACING.md;
const FIELD_GAP = SPACING.sm;

/** Typed confirmation hint + input used by confirm-with-text dialogs. */
export default function ConfirmTextField({
  hint,
  value,
  onChangeText,
  placeholder,
  editable,
}: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();

  return (
    <View style={styles.field}>
      <Text style={[styles.hint, { color: c.textSecondary, fontSize: fs(TYPE_SCALE.body) }]}>
        {hint}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={editable}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        style={[
          styles.input,
          fieldSurface(c),
          { color: c.text, fontSize: fs(TYPE_SCALE.control) },
        ]}
        accessibilityLabel={hint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginTop: FIELD_TOP_MARGIN,
    gap: FIELD_GAP,
  },
  hint: {
    fontWeight: FONT_WEIGHT.medium,
    textAlign: 'center',
  },
  input: {
    ...FIELD_BOX,
  },
});
