import FormField from './FormField';
import NumericFormatTrigger from './NumericFormatTrigger';

interface Props {
  label: string;
  valueLabel: string;
  accessibilityLabel: string;
  onPress: () => void;
}

/** Labeled pressable numeric-format field (currency / decimal separator). */
export default function NumericFormatField({
  label,
  valueLabel,
  accessibilityLabel,
  onPress,
}: Props) {
  return (
    <FormField label={label}>
      <NumericFormatTrigger
        label={valueLabel}
        accessibilityLabel={accessibilityLabel}
        onPress={onPress}
      />
    </FormField>
  );
}
