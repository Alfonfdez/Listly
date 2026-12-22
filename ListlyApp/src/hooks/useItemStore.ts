import { useMemo } from 'react';
import type { Item } from '../database/types';
import type { useVaultSession } from './useVaultSession';
import { useRepoItemActions } from './useRepoItemActions';
import { useVaultItemActions } from './useVaultItemActions';

export interface ItemDraft {
  name: string;
  note: string | null;
  pictures: string | null;
  amount_minor: number | null;
  quantity: number;
}

export type ItemUpdate = ItemDraft;

type VaultSession = ReturnType<typeof useVaultSession>;

interface Options {
  listId: number;
  repoItems: Item[];
  refresh: () => Promise<boolean>;
  vault: VaultSession;
}

export function useItemStore({ listId, repoItems, refresh, vault }: Options) {
  const unlocked = vault.unlocked;
  const items = useMemo<Item[]>(
    () => (unlocked ? vault.items : repoItems),
    [unlocked, vault.items, repoItems],
  );

  const vaultActions = useVaultItemActions(vault);
  const repoActions = useRepoItemActions({ listId, refresh });

  return { unlocked, items, ...(unlocked ? vaultActions : repoActions) };
}
