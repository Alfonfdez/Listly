import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListsSelectionModals from '../../src/components/ListsSelectionModals';
import { resetStub } from '../helpers/configStub';
import type { CollectionWithCounts } from '../../src/database/types';
import { COLLECTION_DELETE_MODES, type CollectionDeleteMode } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

function collection(id: number, name: string): CollectionWithCounts {
  return {
    id,
    name,
    color: '#A78BFA',
    icon: 'folder-outline',
    created_at: 'x',
    position: id,
    pinned: 0,
    total: 0,
    completed: 0,
  };
}

const COLLECTIONS = [collection(1, 'Kitchen'), collection(2, 'Garden')];

function baseProps(overrides: Partial<Parameters<typeof ListsSelectionModals>[0]> = {}) {
  return {
    selectedCollections: COLLECTIONS,
    standaloneListCount: 0,
    collectionDeleteVisible: false,
    combinedDeleteVisible: false,
    onConfirmCollectionDelete: vi.fn<(mode: CollectionDeleteMode) => void>(),
    onCloseCollectionDelete: vi.fn(),
    onConfirmCombinedDelete: vi.fn(),
    onCloseCombinedDelete: vi.fn(),
    ...overrides,
  };
}

describe('ListsSelectionModals', () => {
  beforeEach(() => resetStub());

  it('renders neither dialog when both modes are closed', async () => {
    const view = await render(<ListsSelectionModals {...baseProps()} />);
    expect(view.queryByText(en.collection_delete_many_title(2))).toBeNull();
    expect(view.queryByText(en.collection_delete_empty_many_message)).toBeNull();
  });

  it('routes collection delete move and cascade actions', async () => {
    const user = userEvent.setup();
    const props = baseProps({ collectionDeleteVisible: true });
    const view = await render(<ListsSelectionModals {...props} />);

    expect(view.getByText(en.collection_delete_many_title(2))).toBeTruthy();
    expect(view.getByText('Kitchen')).toBeTruthy();

    await user.press(view.getByLabelText(en.collection_delete_move));
    await user.press(view.getByLabelText(en.collection_delete_also));

    expect(props.onConfirmCollectionDelete).toHaveBeenNthCalledWith(1, COLLECTION_DELETE_MODES.move);
    expect(props.onConfirmCollectionDelete).toHaveBeenNthCalledWith(2, COLLECTION_DELETE_MODES.cascade);
  });

  it('cancels the collection delete modal', async () => {
    const user = userEvent.setup();
    const props = baseProps({ collectionDeleteVisible: true });
    const view = await render(<ListsSelectionModals {...props} />);

    await user.press(view.getByLabelText(en.common_cancel));
    expect(props.onCloseCollectionDelete).toHaveBeenCalledTimes(1);
  });

  it('shows the combined title/message with standalone lists and routes callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps({ combinedDeleteVisible: true, standaloneListCount: 3 });
    const view = await render(<ListsSelectionModals {...props} />);

    expect(view.getByText(en.collection_delete_combined_title(2, 3))).toBeTruthy();
    expect(view.getByText(en.collection_delete_combined_message)).toBeTruthy();

    await user.press(view.getByLabelText(en.select_delete));
    await user.press(view.getByLabelText(en.common_cancel));
    expect(props.onConfirmCombinedDelete).toHaveBeenCalledTimes(1);
    expect(props.onCloseCombinedDelete).toHaveBeenCalledTimes(1);
  });

  it('uses the empty-many message when only collections are selected', async () => {
    const view = await render(
      <ListsSelectionModals {...baseProps({ combinedDeleteVisible: true, standaloneListCount: 0 })} />,
    );
    expect(view.getByText(en.collection_delete_combined_title(2, 0))).toBeTruthy();
    expect(view.getByText(en.collection_delete_empty_many_message)).toBeTruthy();
    expect(view.queryByText(en.collection_delete_combined_message)).toBeNull();
  });
});
