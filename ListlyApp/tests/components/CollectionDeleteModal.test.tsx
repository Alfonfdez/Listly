import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub } from '../helpers/configStub';
import CollectionDeleteModal from '../../src/components/CollectionDeleteModal';
import { darkColors } from '../../src/constants/themes';
import type { CollectionWithCounts } from '../../src/database/types';

function collection(id: number, name: string, color = '#FBBF24'): CollectionWithCounts {
  return {
    id,
    name,
    color,
    icon: 'folder-outline',
    created_at: 'x',
    position: id,
    pinned: 0,
    total: 0,
    completed: 0,
  };
}

const COLLECTIONS = [
  collection(1, 'Kitchen'),
  collection(2, 'Garden', '#A3E635'),
  collection(3, 'Travel', '#22D3EE'),
  collection(4, 'Work', '#F472B6'),
];

function renderModal(collections: CollectionWithCounts[]) {
  return render(
    <CollectionDeleteModal
      visible
      collections={collections}
      onMove={vi.fn()}
      onDelete={vi.fn()}
      onCancel={vi.fn()}
    />,
  );
}

describe('CollectionDeleteModal', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the names with theme ink and sizes the list to four rows', async () => {
    const view = await renderModal(COLLECTIONS);

    expect(flattenStyle(view.getByText('Kitchen').props.style).color).toBe(darkColors.text);
    const list = view.getByTestId('collection-delete-list');
    expect(flattenStyle(list.props.style).maxHeight).toBe(184);
    expect(list.props.showsVerticalScrollIndicator).toBe(false);
  });

  it('shows the scroll indicator when more than four collections are listed', async () => {
    const view = await renderModal([...COLLECTIONS, collection(5, 'Archive')]);

    expect(view.getByTestId('collection-delete-list').props.showsVerticalScrollIndicator).toBe(true);
  });
});
