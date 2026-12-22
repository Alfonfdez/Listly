import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, renderHook } from '@testing-library/react-native';
import { usePhotosScreen } from '../../src/hooks/usePhotosScreen';
import type { PhotoLibrary, PhotoSummary } from '../../src/utils/photoLibrary';
import type { PhotoCard } from '../../src/utils/photoBands';

const {
  nav,
  app,
  usePhotoLibrary,
  usePhotoSelection,
  useScreenSearch,
  usePhotoScreenInteractions,
  usePhotoLibraryView,
  usePhotoDeleteFlow,
  useSelectSearchHeader,
  capturedCard,
} = vi.hoisted(() => ({
  nav: { navigate: vi.fn(), setOptions: vi.fn() },
  app: { collections: [] as unknown[], clearListItemsCache: vi.fn(), refresh: vi.fn() },
  usePhotoLibrary: vi.fn(),
  usePhotoSelection: vi.fn(),
  useScreenSearch: vi.fn(),
  usePhotoScreenInteractions: vi.fn(),
  usePhotoLibraryView: vi.fn(),
  usePhotoDeleteFlow: vi.fn(),
  useSelectSearchHeader: vi.fn(),
  capturedCard: { props: null as Record<string, unknown> | null },
}));

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => nav,
}));

vi.mock('../../src/context/AppContext', () => ({
  useApp: () => app,
}));

vi.mock('../../src/hooks/usePhotoLibrary', () => ({
  usePhotoLibrary: () => usePhotoLibrary(),
}));

vi.mock('../../src/hooks/usePhotoSelection', () => ({
  usePhotoSelection: () => usePhotoSelection(),
}));

vi.mock('../../src/hooks/useScreenSearch', () => ({
  useScreenSearch: () => useScreenSearch(),
}));

vi.mock('../../src/hooks/usePhotoScreenInteractions', () => ({
  usePhotoScreenInteractions: (options: unknown) => usePhotoScreenInteractions(options),
}));

vi.mock('../../src/hooks/usePhotoLibraryView', () => ({
  usePhotoLibraryView: (options: unknown) => usePhotoLibraryView(options),
}));

vi.mock('../../src/hooks/usePhotoDeleteFlow', () => ({
  usePhotoDeleteFlow: (options: unknown) => usePhotoDeleteFlow(options),
}));

vi.mock('../../src/hooks/useSelectSearchHeader', () => ({
  useSelectSearchHeader: (options: unknown) => useSelectSearchHeader(options),
}));

vi.mock('../../src/components/photos/PhotoCollectionCard', () => ({
  default: (props: Record<string, unknown>) => {
    capturedCard.props = props;
    return <Text testID="photo-card">{String((props.card as PhotoCard).key)}</Text>;
  },
}));

const LIBRARY = { groups: [], summary: {} } as unknown as PhotoLibrary;
const SUMMARY = {
  photoCount: 2,
  bytes: 2048,
  missingCount: 1,
  storedBytes: 4096,
  unlinkedBytes: 2048,
  backupEstimate: 10000,
} as PhotoSummary;
const CARD: PhotoCard = { key: 'standalone', collection: null, lists: [] };
const COLLECTIONS = [] as unknown[];

let libraryResult: Record<string, unknown>;
let selectionResult: Record<string, unknown>;
let searchResult: Record<string, unknown>;
let interactionsResult: Record<string, unknown>;
let viewResult: Record<string, unknown>;
let deleteFlowResult: Record<string, unknown>;

describe('usePhotosScreen', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    capturedCard.props = null;
    app.collections = COLLECTIONS;
    app.clearListItemsCache = vi.fn();
    app.refresh = vi.fn(async () => true);

    libraryResult = {
      library: LIBRARY,
      loading: false,
      error: false,
      reload: vi.fn(async () => {}),
    };
    selectionResult = {
      selectMode: false,
      selectedIds: new Set<string>(),
      toggleSelectMode: vi.fn(),
      toggleItem: vi.fn(),
      allSelected: vi.fn(() => false),
      toggleSelectAll: vi.fn(),
      reconcileSelection: vi.fn(),
      exitSelectMode: vi.fn(),
    };
    searchResult = {
      searchActive: false,
      query: '',
      setQuery: vi.fn(),
      openSearch: vi.fn(),
      closeSearch: vi.fn(),
    };
    interactionsResult = {
      missingOnly: false,
      toggleMissingFilter: vi.fn(),
      resetMissingFilter: vi.fn(),
      viewer: null,
      onPhotoPress: vi.fn(),
      closeViewer: vi.fn(),
      ownersFor: null,
      showOwners: vi.fn(),
      closeOwners: vi.fn(),
      openList: vi.fn(),
      openCollection: vi.fn(),
    };
    viewResult = {
      summary: SUMMARY,
      photoCount: 2,
      missingCount: 1,
      visibleKeys: ['key-1', 'key-2'],
      refsByKey: new Map(),
      missingUris: ['file:///missing.jpg'],
      cards: [CARD],
      showStandaloneLabel: true,
    };
    deleteFlowResult = {
      confirm: null,
      busy: false,
      openDeleteConfirm: vi.fn(),
      openMissingConfirm: vi.fn(),
      closeConfirm: vi.fn(),
      acceptDelete: vi.fn(async () => {}),
    };

    usePhotoLibrary.mockReturnValue(libraryResult);
    usePhotoSelection.mockReturnValue(selectionResult);
    useScreenSearch.mockReturnValue(searchResult);
    usePhotoScreenInteractions.mockReturnValue(interactionsResult);
    usePhotoLibraryView.mockReturnValue(viewResult);
    usePhotoDeleteFlow.mockReturnValue(deleteFlowResult);
    useSelectSearchHeader.mockReturnValue(undefined);
  });

  it('wires photo hooks and returns screen data and callbacks', async () => {
    const { result } = await renderHook(() => usePhotosScreen());

    expect(usePhotoScreenInteractions).toHaveBeenCalledWith({
      navigation: nav,
      selectMode: false,
      toggleItem: selectionResult.toggleItem,
    });
    expect(usePhotoLibraryView).toHaveBeenCalledWith({
      library: LIBRARY,
      collections: COLLECTIONS,
      query: '',
      missingOnly: false,
    });
    expect(usePhotoDeleteFlow).toHaveBeenCalledWith({
      selectedIds: selectionResult.selectedIds,
      refsByKey: viewResult.refsByKey,
      missingUris: viewResult.missingUris,
      resetMissingFilter: interactionsResult.resetMissingFilter,
      exitSelectMode: selectionResult.exitSelectMode,
      clearListItemsCache: app.clearListItemsCache,
      refresh: app.refresh,
      reload: libraryResult.reload,
    });
    expect(useSelectSearchHeader).toHaveBeenCalledWith({
      navigation: nav,
      searchActive: false,
      onSearchClose: searchResult.closeSearch,
      onSearchToggle: searchResult.openSearch,
      selectMode: false,
      visible: true,
      showSelect: true,
      onToggleSelect: selectionResult.toggleSelectMode,
    });
    expect(result.current).toMatchObject({
      loading: false,
      library: LIBRARY,
      error: false,
      cards: [CARD],
      summary: SUMMARY,
      missingCount: 1,
      visibleKeys: ['key-1', 'key-2'],
      selectedIds: selectionResult.selectedIds,
      confirm: null,
      busy: false,
      ownersFor: null,
      viewer: null,
    });
  });

  it('reconciles visible selection only while select mode is active', async () => {
    const { rerender } = await renderHook(
      (_props: Record<string, never>) => usePhotosScreen(),
      { initialProps: {} },
    );
    expect(selectionResult.reconcileSelection).not.toHaveBeenCalled();

    selectionResult.selectMode = true;
    const nextKeys = ['key-1', 'key-2'];
    viewResult.visibleKeys = nextKeys;
    usePhotoSelection.mockReturnValue(selectionResult);
    usePhotoLibraryView.mockReturnValue(viewResult);
    await rerender({});
    expect(selectionResult.reconcileSelection).toHaveBeenCalledWith(nextKeys);

    (selectionResult.reconcileSelection as ReturnType<typeof vi.fn>).mockClear();
    const changedKeys = ['key-2'];
    viewResult.visibleKeys = changedKeys;
    await rerender({});
    expect(selectionResult.reconcileSelection).toHaveBeenCalledWith(changedKeys);
  });

  it('passes select/search header visibility from the photo count', async () => {
    const { rerender } = await renderHook(
      (_props: Record<string, never>) => usePhotosScreen(),
      { initialProps: {} },
    );
    expect(useSelectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      visible: true,
      showSelect: true,
    }));

    viewResult.photoCount = 0;
    usePhotoLibraryView.mockReturnValue(viewResult);
    await rerender({});
    expect(useSelectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      visible: false,
      showSelect: false,
    }));
  });

  it('renders cards with forwarded props and updates them on rerender', async () => {
    const { result, rerender } = await renderHook(
      (_props: Record<string, never>) => usePhotosScreen(),
      { initialProps: {} },
    );
    const firstView = await render(<>{result.current.renderCard({ item: CARD })}</>);
    expect(firstView.getByTestId('photo-card')).toBeTruthy();
    expect(capturedCard.props).toMatchObject({
      card: CARD,
      showStandaloneLabel: true,
      selectMode: false,
      selectedIds: selectionResult.selectedIds,
      onOpenList: interactionsResult.openList,
      onOpenCollection: interactionsResult.openCollection,
      onPhotoPress: interactionsResult.onPhotoPress,
      onShowOwners: interactionsResult.showOwners,
    });

    const nextSelected = new Set(['key-1']);
    selectionResult.selectedIds = nextSelected;
    selectionResult.selectMode = true;
    const nextOpenList = vi.fn();
    interactionsResult.openList = nextOpenList;
    viewResult.showStandaloneLabel = false;
    usePhotoSelection.mockReturnValue(selectionResult);
    usePhotoScreenInteractions.mockReturnValue(interactionsResult);
    usePhotoLibraryView.mockReturnValue(viewResult);
    await rerender({});
    await render(<>{result.current.renderCard({ item: CARD })}</>);
    expect(capturedCard.props).toMatchObject({
      card: CARD,
      showStandaloneLabel: false,
      selectMode: true,
      selectedIds: nextSelected,
      onOpenList: nextOpenList,
    });
  });

  it('updates returned values and forwarded options on rerender', async () => {
    const { result, rerender } = await renderHook(
      (_props: Record<string, never>) => usePhotosScreen(),
      { initialProps: {} },
    );
    expect(result.current.loading).toBe(false);

    libraryResult.loading = true;
    libraryResult.library = null;
    libraryResult.error = true;
    selectionResult.selectMode = true;
    selectionResult.selectedIds = new Set(['key-1']);
    searchResult.query = 'milk';
    searchResult.searchActive = true;
    interactionsResult.missingOnly = true;
    viewResult.photoCount = 0;
    deleteFlowResult.busy = true;
    usePhotoLibrary.mockReturnValue(libraryResult);
    usePhotoSelection.mockReturnValue(selectionResult);
    useScreenSearch.mockReturnValue(searchResult);
    usePhotoScreenInteractions.mockReturnValue(interactionsResult);
    usePhotoLibraryView.mockReturnValue(viewResult);
    usePhotoDeleteFlow.mockReturnValue(deleteFlowResult);

    await rerender({});

    expect(usePhotoLibraryView).toHaveBeenLastCalledWith({
      library: null,
      collections: COLLECTIONS,
      query: 'milk',
      missingOnly: true,
    });
    expect(usePhotoDeleteFlow).toHaveBeenLastCalledWith(expect.objectContaining({
      selectedIds: selectionResult.selectedIds,
      resetMissingFilter: interactionsResult.resetMissingFilter,
    }));
    expect(useSelectSearchHeader).toHaveBeenLastCalledWith(expect.objectContaining({
      searchActive: true,
      selectMode: true,
      visible: false,
      showSelect: false,
    }));
    expect(result.current).toMatchObject({
      loading: true,
      library: null,
      error: true,
      selectMode: true,
      query: 'milk',
      searchActive: true,
      missingOnly: true,
      busy: true,
    });
  });
});
