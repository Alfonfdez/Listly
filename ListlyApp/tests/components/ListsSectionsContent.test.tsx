import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import ListsSectionsContent, {
  type ListsSectionsContentProps,
} from '../../src/components/ListsSectionsContent';
import type { ListsGridSectionProps } from '../../src/components/ListsGridSection';
import type { CollectionWithCounts, ListWithCounts } from '../../src/database/types';
import { ICONS } from '../../src/constants/icons';
import { GRID_GAP, LIST_BOTTOM_FAB_PADDING } from '../../src/components/componentStyles';
import { en } from '../../src/i18n/en';
import { flattenStyle } from '../helpers/style';
import { resetStub } from '../helpers/configStub';

const { captured } = vi.hoisted(() => ({
  captured: {
    sections: {} as Record<string, Record<string, unknown>>,
    removeTarget: null as Record<string, unknown> | null,
  },
}));

vi.mock('../../src/components/ListsGridSection', () => ({
  default: (props: Record<string, unknown>) => {
    captured.sections[String(props.titleLabel)] = props;
    return <Text testID={`section-${String(props.titleLabel)}`}>{String(props.titleLabel)}</Text>;
  },
}));

vi.mock('../../src/components/RemoveFromCollectionTarget', () => ({
  default: (props: Record<string, unknown>) => {
    captured.removeTarget = props;
    return <Text testID="remove-target">{String(props.label)}</Text>;
  },
}));

const COLLECTION: CollectionWithCounts = {
  id: 10,
  name: 'Home',
  color: '#A855F7',
  icon: 'home-outline',
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  total: 3,
  completed: 1,
};

const COLLECTION2: CollectionWithCounts = { ...COLLECTION, id: 11, name: 'Garden', position: 1 };

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: '2026-01-01',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 5,
  completed: 2,
};

const LIST2: ListWithCounts = { ...LIST, id: 2, name: 'Work', position: 1 };

function makeCollectionsSection(
  overrides: Partial<ListsSectionsContentProps['collectionsSection']> = {},
): ListsSectionsContentProps['collectionsSection'] {
  return {
    showTitle: true,
    showGrid: true,
    gridKey: 'collections-2-10',
    data: [COLLECTION],
    renderItem: vi.fn() as unknown as ListsGridSectionProps<CollectionWithCounts>['renderItem'],
    columns: 2,
    sortEnabled: true,
    columnGap: GRID_GAP,
    rowGap: GRID_GAP,
    onDragEnd: vi.fn() as unknown as ListsGridSectionProps<CollectionWithCounts>['onDragEnd'],
    onDragStart: vi.fn() as unknown as ListsGridSectionProps<CollectionWithCounts>['onDragStart'],
    ...overrides,
  };
}

function makeListsSection(
  overrides: Partial<ListsSectionsContentProps['listsSection']> = {},
): ListsSectionsContentProps['listsSection'] {
  return {
    showTitle: true,
    showGrid: true,
    gridKey: 'grid-2-1',
    data: [LIST],
    renderItem: vi.fn() as unknown as ListsGridSectionProps<ListWithCounts>['renderItem'],
    columns: 2,
    sortEnabled: true,
    columnGap: GRID_GAP,
    rowGap: GRID_GAP,
    onDragEnd: vi.fn() as unknown as ListsGridSectionProps<ListWithCounts>['onDragEnd'],
    onDragStart: vi.fn() as unknown as ListsGridSectionProps<ListWithCounts>['onDragStart'],
    onActiveItemDropped: vi.fn() as unknown as ListsGridSectionProps<ListWithCounts>['onActiveItemDropped'],
    ...overrides,
  };
}

function baseProps(overrides: Partial<ListsSectionsContentProps> = {}): ListsSectionsContentProps {
  return {
    hasContent: true,
    mode: 'home',
    searching: false,
    selectMode: false,
    scrollRef: { current: null } as unknown as ListsSectionsContentProps['scrollRef'],
    onScrollBeginDrag: vi.fn(),
    collectionsSection: makeCollectionsSection(),
    listsSection: makeListsSection(),
    inCollectionDetail: false,
    removeTarget: {
      active: false,
      hover: false,
      onItemEnter: vi.fn(),
      onItemLeave: vi.fn(),
      onItemDrop: vi.fn(),
    },
    ...overrides,
  };
}

describe('ListsSectionsContent', () => {
  beforeEach(() => {
    resetStub();
    captured.sections = {};
    captured.removeTarget = null;
  });

  it('renders the empty state without scroll, sections or remove target', async () => {
    const view = await render(<ListsSectionsContent {...baseProps({ hasContent: false })} />);

    expect(view.getByText(en.home_empty_all)).toBeTruthy();
    expect(view.getByText(en.home_empty_all_hint)).toBeTruthy();
    expect(view.queryByTestId('lists-scroll')).toBeNull();
    expect(Object.keys(captured.sections)).toHaveLength(0);
    expect(view.queryByTestId('remove-target')).toBeNull();
  });

  it('renders the scroll container with shared styles and reset callback', async () => {
    const props = baseProps();
    const view = await render(<ListsSectionsContent {...props} />);
    const scroll = view.getByTestId('lists-scroll');
    const normalContent = flattenStyle(scroll.props.contentContainerStyle);

    expect(normalContent).toMatchObject({
      flexGrow: 1,
      paddingBottom: LIST_BOTTOM_FAB_PADDING,
      gap: GRID_GAP,
    });
    expect(normalContent.paddingTop).toBeUndefined();
    expect(scroll.props.showsVerticalScrollIndicator).toBe(false);

    scroll.props.onScrollBeginDrag();
    expect(props.onScrollBeginDrag).toHaveBeenCalledTimes(1);

    const selecting = await render(<ListsSectionsContent {...baseProps({ selectMode: true })} />);
    const selectContent = flattenStyle(selecting.getByTestId('lists-scroll').props.contentContainerStyle);
    expect(selectContent.paddingTop).toBe(GRID_GAP);
  });

  it('forwards both section groups with localized titles, icons and shared scroll ref', async () => {
    const collectionsSection = makeCollectionsSection({
      showTitle: false,
      showGrid: true,
      gridKey: 'collections-1-x',
      data: [COLLECTION2],
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: 10,
    });
    const listsSection = makeListsSection({
      showTitle: true,
      showGrid: false,
      gridKey: 'lists-x',
      data: [LIST2],
      columns: 1,
      sortEnabled: false,
      columnGap: 0,
      rowGap: 10,
    });
    const props = baseProps({ collectionsSection, listsSection });
    await render(<ListsSectionsContent {...props} />);

    const collections = captured.sections[en.collection_section_title];
    expect(collections).toMatchObject({
      ...collectionsSection,
      titleIcon: ICONS.collection,
      titleLabel: en.collection_section_title,
      scrollRef: props.scrollRef,
    });

    const lists = captured.sections[en.home_section_lists];
    expect(lists).toMatchObject({
      ...listsSection,
      titleIcon: ICONS.list,
      titleLabel: en.home_section_lists,
      scrollRef: props.scrollRef,
    });
  });

  it('renders the remove target only in collection detail and forwards its props', async () => {
    const removeTarget = {
      active: true,
      hover: true,
      onItemEnter: vi.fn(),
      onItemLeave: vi.fn(),
      onItemDrop: vi.fn(),
    };
    const detail = await render(
      <ListsSectionsContent
        {...baseProps({ inCollectionDetail: true, removeTarget })}
      />,
    );

    expect(detail.getByTestId('remove-target')).toBeTruthy();
    expect(captured.removeTarget).toMatchObject({
      ...removeTarget,
      label: en.collection_remove_label,
      hint: en.collection_remove_hint,
    });

    captured.removeTarget = null;
    const normal = await render(
      <ListsSectionsContent {...baseProps({ inCollectionDetail: false })} />,
    );
    expect(normal.queryByTestId('remove-target')).toBeNull();
    expect(captured.removeTarget).toBeNull();
  });

  it('updates content, sections and target props on rerender', async () => {
    const view = await render(<ListsSectionsContent {...baseProps()} />);
    expect(view.getByTestId('lists-scroll')).toBeTruthy();
    expect(captured.sections[en.collection_section_title]).toMatchObject({
      data: [COLLECTION],
      gridKey: 'collections-2-10',
    });

    const updatedCollections = makeCollectionsSection({
      data: [COLLECTION2],
      gridKey: 'collections-1-11',
      columns: 1,
    });
    const updatedLists = makeListsSection({
      data: [LIST2],
      gridKey: 'lists-2',
      showTitle: false,
    });
    const updatedTarget = {
      active: true,
      hover: true,
      onItemEnter: vi.fn(),
      onItemLeave: vi.fn(),
      onItemDrop: vi.fn(),
    };
    await view.rerender(
      <ListsSectionsContent
        {...baseProps({
          selectMode: true,
          collectionsSection: updatedCollections,
          listsSection: updatedLists,
          inCollectionDetail: true,
          removeTarget: updatedTarget,
        })}
      />,
    );

    const selectContent = flattenStyle(view.getByTestId('lists-scroll').props.contentContainerStyle);
    expect(selectContent.paddingTop).toBe(GRID_GAP);
    expect(captured.sections[en.collection_section_title]).toMatchObject({
      ...updatedCollections,
      scrollRef: expect.anything(),
    });
    expect(captured.sections[en.home_section_lists]).toMatchObject({
      ...updatedLists,
      titleIcon: ICONS.list,
      scrollRef: expect.anything(),
    });
    expect(captured.removeTarget).toMatchObject({
      ...updatedTarget,
      label: en.collection_remove_label,
      hint: en.collection_remove_hint,
    });

    await view.rerender(
      <ListsSectionsContent
        {...baseProps({
          hasContent: false,
          mode: 'collections',
          searching: true,
          inCollectionDetail: false,
        })}
      />,
    );
    expect(view.queryByTestId('lists-scroll')).toBeNull();
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByTestId('remove-target')).toBeNull();
  });
});
