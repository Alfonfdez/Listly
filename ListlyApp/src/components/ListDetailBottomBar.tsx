import type { ComponentProps } from 'react';
import AddItemBar from './AddItemBar';
import SelectionActionBar from './SelectionActionBar';

interface Props {
  selectMode: boolean;
  addItem: ComponentProps<typeof AddItemBar>;
  selection: ComponentProps<typeof SelectionActionBar>;
}

/** Bottom bar for list detail: add item composer or selection action bar. */
export default function ListDetailBottomBar({ selectMode, addItem, selection }: Props) {
  return selectMode ? <SelectionActionBar {...selection} /> : <AddItemBar {...addItem} />;
}
