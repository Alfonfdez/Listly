import { useMemo, useRef } from 'react';
import { listRepo, collectionRepo } from '../database';
import { logError } from '../utils/errors';
import { resolvePinSelectionState } from '../utils/pinSelection';
import type { CollectionWithCounts, ListWithCounts } from '../database/types';

interface Options {
  lists: ListWithCounts[];
  collections: CollectionWithCounts[];
  selectedIds: ReadonlySet<number>;
  selectedCollectionIds: ReadonlySet<number>;
  refresh: () => Promise<boolean>;
}

export function useListsSelection({
  lists,
  collections,
  selectedIds,
  selectedCollectionIds,
  refresh,
}: Options) {
  const selectedListItems = useMemo(
    () => lists.filter(l => selectedIds.has(l.id)),
    [lists, selectedIds],
  );

  const selectedCollectionItems = useMemo(
    () => collections.filter(col => selectedCollectionIds.has(col.id)),
    [collections, selectedCollectionIds],
  );

  const pinState = useMemo(
    () => resolvePinSelectionState(selectedListItems, selectedCollectionItems),
    [selectedListItems, selectedCollectionItems],
  );
  const allSelectedPinned = pinState.allPinned;
  // Blocks a second pin tap landing in the same tick before refresh settles.
  const pinningRef = useRef(false);

  const handlePinPress = useMemo(
    () => () => {
      if (!pinState.hasSelection || pinningRef.current) return;
      pinningRef.current = true;
      const nextPinned = pinState.nextPinned;
      const { scope } = pinState;
      void (async () => {
        try {
          for (const l of selectedListItems) {
            await listRepo.setPinned(l.id, nextPinned);
          }
          for (const col of selectedCollectionItems) {
            await collectionRepo.setPinned(col.id, nextPinned);
          }
        } catch (error) {
          logError(scope, error);
        } finally {
          // A partial write (or a failure after some writes) must still reload
          // so the grid does not keep stale stars/order.
          try {
            await refresh();
          } finally {
            pinningRef.current = false;
          }
        }
      })();
    },
    [pinState, selectedListItems, selectedCollectionItems, refresh],
  );

  return { selectedListItems, selectedCollectionItems, allSelectedPinned, handlePinPress };
}
