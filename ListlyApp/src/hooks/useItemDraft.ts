import { useCallback, useState } from 'react';
import { useAmountInput } from './useAmountInput';
import { useItemPhotos } from './useItemPhotos';
import { validateItemName, type ItemNameError } from '../utils/validation';
import { lineTotalMinor } from '../utils/numeric';
import { buildItemDraftPayload, type ItemDraftPayload } from '../utils/itemDraft';
import { resolveItemDraftSeed } from '../utils/itemDraftSeed';
import { AMOUNT_FORMATS, DEFAULT_QUANTITY, type AmountFormat } from '../constants/types';

export interface ItemDraftSeed {
  name: string;
  note: string;
  photos: string[];
  amountMinor: number | null;
  quantity: number;
}

interface Options {
  existingNames: ReadonlySet<string>;
  numeric?: boolean;
  validateOnChange?: boolean;
  /** Global decimal/grouping style used to display the amount input. */
  amountFormat?: AmountFormat;
}

export const EMPTY_ITEM_DRAFT: ItemDraftSeed = {
  name: '',
  note: '',
  photos: [],
  amountMinor: null,
  quantity: DEFAULT_QUANTITY,
};

export function useItemDraft({ existingNames, numeric = false, validateOnChange = false, amountFormat = AMOUNT_FORMATS.plain }: Options) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [quantity, setQuantity] = useState(DEFAULT_QUANTITY);
  const [error, setError] = useState<ItemNameError | null>(null);
  const {
    amount,
    amountDisplay,
    amountMinor,
    setAmount,
    onAmountChange,
    onAmountFocus,
    onAmountBlur,
    applyAmount,
  } = useAmountInput({ amountFormat });
  const {
    photos,
    setPhotos,
    handleTakePhoto,
    handlePickFromGallery,
    handleRemovePhoto,
    finalizePhotos,
    discardPhotos,
    syncBaseline,
  } = useItemPhotos();

  const lineTotal = lineTotalMinor(amountMinor, quantity);

  const onNameChange = useCallback(
    (value: string) => {
      setName(value);
      setError(validateOnChange ? validateItemName(value, existingNames) : null);
    },
    [validateOnChange, existingNames],
  );

  const validate = useCallback((): ItemNameError | null => {
    const err = validateItemName(name, existingNames);
    setError(err);
    return err;
  }, [name, existingNames]);

  const setNameError = useCallback((err: ItemNameError | null) => {
    setError(err);
  }, []);

  const applySeed = useCallback(
    (seed: ItemDraftSeed) => {
      const values = resolveItemDraftSeed(seed);
      setName(values.name);
      setNote(values.note);
      setPhotos(values.photos);
      syncBaseline(values.photos);
      applyAmount(values.amount);
      setQuantity(values.quantity);
      setError(null);
    },
    [applyAmount, setPhotos, syncBaseline],
  );

  const reset = useCallback(() => applySeed(EMPTY_ITEM_DRAFT), [applySeed]);

  const buildPayload = useCallback(
    (): ItemDraftPayload => buildItemDraftPayload({
      name,
      note,
      photos,
      numeric,
      amountMinor,
      quantity,
    }),
    [name, note, photos, numeric, amountMinor, quantity],
  );

  return {
    name,
    note,
    amount,
    amountDisplay,
    quantity,
    error,
    amountMinor,
    lineTotal,
    photos,
    setName,
    setNote,
    setAmount,
    setQuantity,
    onNameChange,
    onAmountChange,
    onAmountFocus,
    onAmountBlur,
    handleTakePhoto,
    handlePickFromGallery,
    handleRemovePhoto,
    finalizePhotos,
    discardPhotos,
    validate,
    setNameError,
    applySeed,
    reset,
    buildPayload,
  };
}

/** Draft slice consumed by the add-bar and edit-modal numeric field groups. */
export type ItemNumericDraft = Pick<
  ReturnType<typeof useItemDraft>,
  | 'amountDisplay'
  | 'onAmountChange'
  | 'onAmountFocus'
  | 'onAmountBlur'
  | 'amountMinor'
  | 'quantity'
  | 'setQuantity'
>;
