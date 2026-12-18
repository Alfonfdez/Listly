import { useLabels } from '../hooks/useLabels';
import { ItemQuantityField } from './ItemFields';
import FormField from './FormField';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

/** Quantity field with compact stepper for numeric item forms. */
export default function ItemFormQuantityField({ value, onChange }: Props) {
  const labels = useLabels();

  return (
    <FormField label={labels.item_quantity_label}>
      <ItemQuantityField value={value} onChange={onChange} compact />
    </FormField>
  );
}
