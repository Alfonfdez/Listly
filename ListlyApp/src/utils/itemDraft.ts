import { clampQuantity } from './numeric';

export interface ItemDraftPayload {
  name: string;
  note: string | null;
  photos: string[];
  amountMinor: number | null;
  quantity: number;
}

export interface ItemDraftPayloadInput {
  name: string;
  note: string;
  photos: string[];
  numeric: boolean;
  amountMinor: number | null;
  quantity: number;
}

/** Builds the validated payload stored when an add/edit item draft is saved. */
export function buildItemDraftPayload({
  name,
  note,
  photos,
  numeric,
  amountMinor,
  quantity,
}: ItemDraftPayloadInput): ItemDraftPayload {
  const trimmedNote = note.trim();
  return {
    name: name.trim(),
    note: trimmedNote ? trimmedNote : null,
    photos,
    amountMinor: numeric ? amountMinor : null,
    quantity: numeric ? clampQuantity(quantity) : 0,
  };
}
