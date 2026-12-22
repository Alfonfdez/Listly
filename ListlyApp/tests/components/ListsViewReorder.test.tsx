import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import ListsView from '../../src/components/ListsView';
import { buildAppMock, resetAppStub, setBaseLists, setLists } from '../helpers/appStub';
import { resetStub } from '../helpers/configStub';
import { listRepo } from '../../src/database';
import type { ListWithCounts } from '../../src/database/types';

vi.mock('expo-sqlite', () => ({ openDatabaseSync: vi.fn() }));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

vi.mock('../../src/database', () => ({
  listRepo: {
    deleteMany: vi.fn(async () => {}),
    reorder: vi.fn(async () => {}),
    reorderFromDrag: vi.fn(async () => {}),
    moveToCollection: vi.fn(async () => {}),
    removeFromCollection: vi.fn(async () => {}),
    setPinned: vi.fn(async () => {}),
  },
  itemRepo: {},
  collectionRepo: {
    deleteMany: vi.fn(async () => {}),
    reorder: vi.fn(async () => {}),
    reorderFromDrag: vi.fn(async () => {}),
    setPinned: vi.fn(async () => {}),
  },
}));

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useNavigation: () => ({ navigate: vi.fn() }),
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

const LISTS: ListWithCounts[] = [
  { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: null, created_at: 'x', position: 0, pinned: 0, kind: 'standard', total: 5, completed: 2 },
  { id: 2, name: 'Work Tasks', color: '#34D399', icon: 'briefcase-outline', collection_id: null, created_at: 'x', position: 1, pinned: 0, kind: 'standard', total: 2, completed: 0 },
];

const props = {
  variant: 'grid' as const,
  collectionsVariant: 'grid' as const,
  mode: 'home' as const,
  searchActive: false,
  query: '',
  onQueryChange: () => {},
  onSearchClose: () => {},
  selectMode: false,
  selectedIds: new Set<number>(),
  selectedCollectionIds: new Set<number>(),
  onToggleItem: () => {},
  onToggleCollection: () => {},
  onOpenDeleteConfirm: () => {},
  onExitSelectMode: () => {},
  deleteConfirmVisible: false,
  onCancelDeleteConfirm: () => {},
  onConfirmDelete: () => {},
  selectedCount: 0,
  onToggleSelectAll: () => {},
  onReconcileSelection: () => {},
  onReconcileCollections: () => {},
};

describe('ListsView accessible reordering', () => {
  beforeEach(() => {
    resetStub();
    resetAppStub();
    vi.mocked(listRepo.reorderFromDrag).mockClear();
    setLists(LISTS);
    setBaseLists(LISTS);
  });

  it('exposes Move down on the first tile and Move up on the last', async () => {
    const view = await render(<ListsView {...props} />);
    await waitFor(() => expect(view.queryAllByText('Groceries')).toHaveLength(1));

    expect(
      view.getByLabelText('Groceries').props.accessibilityActions.map((action: { name: string }) => action.name),
    ).toEqual(['moveDown']);
    expect(
      view.getByLabelText('Work Tasks').props.accessibilityActions.map((action: { name: string }) => action.name),
    ).toEqual(['moveUp']);
  });

  it('persists the move with the same call as a drag', async () => {
    const view = await render(<ListsView {...props} />);
    await waitFor(() => expect(view.queryAllByText('Groceries')).toHaveLength(1));

    view.getByLabelText('Groceries').props.onAccessibilityAction({
      nativeEvent: { actionName: 'moveDown' },
    });

    await waitFor(() => expect(listRepo.reorderFromDrag).toHaveBeenCalledWith([2, 1], 1, null));
  });
});
