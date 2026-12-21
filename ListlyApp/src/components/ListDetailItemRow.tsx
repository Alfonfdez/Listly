import { useCallback } from 'react';
import { View } from 'react-native';
import type { Item } from '../database/types';
import type { AmountFormatOptions } from '../utils/numeric';
import ItemRow from './ItemRow';

interface Props {
  item: Item;
  selectMode: boolean;
  selected: boolean;
  numeric: boolean;
  amountFormat: Required<AmountFormatOptions>;
  registerRow: (id: number, node: View | null) => void;
  onToggleItem: (id: number) => void;
  onToggle: (id: number) => void | Promise<void>;
  onEditItem: (item: Item) => void;
}

/** One list-detail item row with its measured wrapper and select-mode press routing. */
export default function ListDetailItemRow({
  item,
  selectMode,
  selected,
  numeric,
  amountFormat,
  registerRow,
  onToggleItem,
  onToggle,
  onEditItem,
}: Props) {
  const setRowRef = useCallback((node: View | null) => {
    registerRow(item.id, node);
  }, [item.id, registerRow]);

  return (
    <View ref={setRowRef} collapsable={false}>
      <ItemRow
        item={item}
        selectMode={selectMode}
        selected={selected}
        numeric={numeric}
        amountFormat={amountFormat}
        onToggle={() => (selectMode ? onToggleItem(item.id) : void onToggle(item.id))}
        onEdit={() => onEditItem(item)}
      />
    </View>
  );
}
