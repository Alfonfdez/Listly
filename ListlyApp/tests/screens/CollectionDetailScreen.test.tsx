import { describe, expect, it, beforeEach, vi } from 'vitest';
import { render, fireEvent, within, waitFor, act } from '@testing-library/react-native';
import { useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import CollectionDetailScreen from '../../src/screens/CollectionDetailScreen';
import {
  buildAppMock,
  resetAppStub,
  setCollections,
  setListsByCollectionId,
} from '../helpers/appStub';
import { resetStub, setConfig } from '../helpers/configStub';
import { lastGrid } from '../mocks/react-native-sortables';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';

vi.mock('expo-sqlite', () => ({ openDatabaseSync: vi.fn() }));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => buildAppMock(),
  AppProvider: ({ children }: { children: ReactNode }) => children as ReactNode,
}));

const { collectionRepositoryMock, selectMocks, nav } = vi.hoisted(() => ({
  collectionRepositoryMock: {
    delete: vi.fn(),
    deleteMany: vi.fn(),
  },
  selectMocks: {
    selectMode: false,
    selectedIds: new Set<number>(),
    toggleSelectMode: vi.fn(),
    setSelection: vi.fn(),
    toggleSelectAll: vi.fn(),
  },
  nav: {
    setOptions: vi.fn(),
    navigate: vi.fn(),
    goBack: vi.fn(),
  },
}));

vi.mock('../../src/database', () => ({
  collectionRepo: collectionRepositoryMock,
  listRepo: {
    deleteMany: vi.fn(),
    setPinned: vi.fn(async () => {}),
  },
  itemRepo: {},
}));

vi.mock('../../src/hooks/useSelectMode', () => ({
  useSelectMode: () => ({
    selectMode: selectMocks.selectMode,
    selectedIds: selectMocks.selectedIds,
    toggleItem: vi.fn(),
    allSelected: vi.fn(() => false),
    setSelection: selectMocks.setSelection,
    toggleSelectAll: selectMocks.toggleSelectAll,
    toggleSelectMode: selectMocks.toggleSelectMode,
    exitSelectMode: vi.fn(),
    deleteConfirmVisible: false,
    openDeleteConfirm: vi.fn(),
    closeDeleteConfirm: vi.fn(),
    confirmDelete: vi.fn(),
    reconcileSelection: vi.fn(),
  }),
}));

vi.mock('@react-navigation/native', async () => {
  const React = await import('react');
  return {
    useRoute: () => ({ params: { collectionId: 10 } }),
    useNavigation: () => nav,
    useFocusEffect: (cb: () => void | (() => void)) => {
      React.useEffect(cb, [cb]);
    },
  };
});

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Shopping',
  color: '#A855F7',
  icon: 'folder-outline',
  created_at: 'x',
  position: 0,
  pinned: 0,
  total: 5,
  completed: 2,
};

const LISTS: ListWithCounts[] = [
  { id: 1, name: 'Groceries', color: '#22D3EE', icon: 'cart-outline', collection_id: 10, created_at: 'x', position: 0, pinned: 0, kind: 'standard', total: 3, completed: 1 },
  { id: 2, name: 'Errands', color: '#F87171', icon: 'walk-outline', collection_id: 10, created_at: 'x', position: 1, pinned: 0, kind: 'standard', total: 2, completed: 1 },
];

describe('CollectionDetailScreen', () => {
  beforeEach(() => {
    resetStub();
    resetAppStub();
    collectionRepositoryMock.delete.mockReset();
    collectionRepositoryMock.delete.mockResolvedValue(undefined);
    nav.setOptions.mockReset();
    nav.goBack.mockReset();
    nav.navigate.mockReset();
    selectMocks.selectMode = false;
    selectMocks.selectedIds = new Set();
    selectMocks.toggleSelectMode.mockReset();
    selectMocks.setSelection.mockReset();
    selectMocks.toggleSelectAll.mockReset();
    setCollections([COLLECTION]);
    setListsByCollectionId(new Map([[10, LISTS]]));
  });

  it('renders the collection header and its member lists', async () => {
    const view = await render(<CollectionDetailScreen />);
    expect(await view.findByText('Shopping')).toBeTruthy();
    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('Errands')).toBeTruthy();
    expect(view.getByText('2/5')).toBeTruthy();
  });

  it('offers select-all for the member lists', async () => {
    selectMocks.selectMode = true;
    const view = await render(<CollectionDetailScreen />);
    const row = await view.findByTestId('select-all-row');
    expect(within(row).getByText('2 items')).toBeTruthy();

    fireEvent.press(row);
    expect(selectMocks.toggleSelectAll).toHaveBeenCalledWith([1, 2], []);
  });

  it('keeps search visible and filters the select-all set in select mode', async () => {
    selectMocks.selectMode = true;
    const view = await renderWithHeader();
    fireEvent.press(view.getByLabelText('Search'));
    const searchInput = await view.findByPlaceholderText('Search lists and items...');
    await act(async () => {
      searchInput.props.onChangeText('Groc');
    });

    await waitFor(() => expect(view.queryByText('Errands')).toBeNull());
    const row = await view.findByTestId('select-all-row');
    expect(within(row).getByText('1 item')).toBeTruthy();
    await fireEvent.press(row);
    expect(selectMocks.toggleSelectAll).toHaveBeenCalledWith([1], []);
  });

  it('renders exactly one screen shell (no nested safe-area inset)', async () => {
    const view = await render(<CollectionDetailScreen />);
    expect(await view.findByText('Shopping')).toBeTruthy();
    expect(view.getAllByTestId('screen-shell')).toHaveLength(1);
  });

  it('shows the empty state when the collection has no member lists', async () => {
    setListsByCollectionId(new Map([[10, []]]));
    const view = await render(<CollectionDetailScreen />);
    expect(await view.findByText('No lists yet')).toBeTruthy();
  });

  it('registers search and select in the header when the collection has lists', async () => {
    const view = await renderWithHeader();
    expect(view.getByLabelText('Search')).toBeTruthy();
    expect(view.getByLabelText('Enter select mode')).toBeTruthy();
  });

  it('has no header actions when the collection has no lists', async () => {
    setListsByCollectionId(new Map([[10, []]]));
    await render(<CollectionDetailScreen />);
    const calls = nav.setOptions.mock.calls;
    const lastSetOptions = calls[calls.length - 1]?.[0];
    expect(lastSetOptions?.headerRight).toBeUndefined();
  });

  it('renders member lists as a single-column list when the collection detail layout is list', async () => {
    setConfig({ collectionDetailLayout: 'list' });
    await render(<CollectionDetailScreen />);
    expect(lastGrid()?.columns).toBe(1);
  });

  it('renders member lists as a multi-column grid by default', async () => {
    await render(<CollectionDetailScreen />);
    expect(lastGrid()?.columns).toBeGreaterThan(1);
  });
});

function lastHeaderRight() {
  const calls = nav.setOptions.mock.calls;
  for (let i = calls.length - 1; i >= 0; i--) {
    const opts = calls[i]?.[0];
    if (opts && 'headerRight' in opts) return opts;
  }
  return undefined;
}

function ScreenWithHeader({ screen }: { screen: ReactNode }) {
  const [header, setHeader] = useState<(() => ReactNode) | null>(null);
  useEffect(() => {
    const opts = lastHeaderRight() as { headerRight?: () => ReactNode } | undefined;
    setHeader(() => opts?.headerRight ?? null);
  }, []);
  return (
    <View>
      {screen}
      {header ? header() : null}
    </View>
  );
}

async function renderWithHeader() {
  const view = await render(<ScreenWithHeader screen={<CollectionDetailScreen />} />);
  await view.findByText('Shopping');
  return view;
}
