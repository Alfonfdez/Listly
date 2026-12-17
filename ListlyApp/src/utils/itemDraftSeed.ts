import { formatMinor } from './numeric';
import { toSingleLine } from './text';

export interface ItemDraftSeedInput {
  name: string;
  note: string;
  photos: string[];
  amountMinor: number | null;
  quantity: number;
}

export interface ItemDraftSeedValues {
  name: string;
  note: string;
  photos: string[];
  amount: string;
  quantity: number;
}

/** Normalizes a stored item seed into form draft field values. */
export function resolveItemDraftSeed(seed: ItemDraftSeedInput): ItemDraftSeedValues {
  return {
    name: toSingleLine(seed.name),
    note: seed.note,
    photos: seed.photos,
    amount: seed.amountMinor === null ? '' : formatMinor(seed.amountMinor),
    quantity: seed.quantity,
  };
}
