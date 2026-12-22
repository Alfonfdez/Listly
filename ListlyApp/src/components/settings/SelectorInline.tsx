import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useStackedLayout } from '../../hooks/useStackedLayout';
import { STACKED_COLUMN } from '../componentStyles';
import SelectorInlineOption from './SelectorInlineOption';
import { SPACING } from '../../constants/layout';

export interface Option<T extends string = string> {
  label: string;
  value: T;
  icon?: ReactNode;
}

interface Props<T extends string> {
  options: Option<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

export default function SelectorInline<T extends string>({ options, selected, onSelect }: Props<T>) {
  const stacked = useStackedLayout();

  return (
    <View style={[styles.row, stacked && styles.rowStacked]}>
      {options.map(option => (
        <SelectorInlineOption
          key={option.value}
          label={option.label}
          selected={option.value === selected}
          stacked={stacked}
          onPress={() => onSelect(option.value)}
          icon={option.icon}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  rowStacked: {
    ...STACKED_COLUMN,
  },
});
