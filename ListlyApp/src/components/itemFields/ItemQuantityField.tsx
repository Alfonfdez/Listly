import { useLabels } from '../../hooks/useLabels';
import QuantityStepper from '../QuantityStepper';

interface ItemQuantityFieldProps {
  value: number;
  onChange: (value: number) => void;
  compact?: boolean;
}

export function ItemQuantityField({ value, onChange, compact }: ItemQuantityFieldProps) {
  const labels = useLabels();

  return (
    <QuantityStepper
      value={value}
      onChange={onChange}
      compact={compact}
      label={labels.item_quantity_label}
      decrementLabel={`${labels.item_quantity_label} -`}
      incrementLabel={`${labels.item_quantity_label} +`}
    />
  );
}
