import { useLabels } from '../hooks/useLabels';
import { parseItemPhotos } from '../utils/itemPhotos';
import type { AmountFormatOptions } from '../utils/numeric';
import type { Item } from '../database/types';
import ItemFormModal from './ItemFormModal';

export interface EditState {
  /** The item being edited; the modal is visible while it is non-null. */
  item: Item | null;
  names: ReadonlySet<string>;
  onCancel: () => void;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => Promise<boolean>;
}

interface Props {
  numeric: boolean;
  locked: boolean;
  amountFormat: Required<AmountFormatOptions>;
  edit: EditState;
}

/** Item edit form modal for the list detail screen. */
export default function ListDetailItemEditModal({
  numeric,
  locked,
  amountFormat,
  edit,
}: Props) {
  const labels = useLabels();

  return (
    <ItemFormModal
      visible={edit.item !== null}
      title={labels.item_edit_title}
      initialName={edit.item?.name ?? ''}
      initialNote={edit.item?.note ?? ''}
      initialPhotos={parseItemPhotos(edit.item?.pictures ?? null)}
      existingNames={edit.names}
      allowDelete
      numeric={numeric}
      photosAllowed={!locked}
      amountFormat={amountFormat}
      initialAmountMinor={edit.item?.amount_minor ?? null}
      initialQuantity={edit.item?.quantity ?? 0}
      createdAt={edit.item?.created_at}
      updatedAt={edit.item?.updated_at}
      onCancel={edit.onCancel}
      onSave={edit.onSave}
      onDelete={edit.onDelete}
    />
  );
}
