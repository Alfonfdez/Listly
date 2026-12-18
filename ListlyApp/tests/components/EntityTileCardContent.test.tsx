import { beforeEach, describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import EntityTileCardContent, {
  type TileEntity,
} from '../../src/components/EntityTileCardContent';
import { resetStub } from '../helpers/configStub';

const LIST: TileEntity = {
  id: 1,
  kind: 'list',
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  pinned: 0,
  completed: 2,
  total: 5,
};

const COLLECTION: TileEntity = {
  id: 10,
  kind: 'collection',
  name: 'Shopping',
  color: '#A855F7',
  icon: 'folder-outline',
  pinned: 0,
  completed: 1,
  total: 3,
};

function baseProps(
  overrides: Partial<Parameters<typeof EntityTileCardContent>[0]> = {},
): Parameters<typeof EntityTileCardContent>[0] {
  return {
    entity: LIST,
    selectMode: false,
    selected: false,
    reserveCollectionLine: false,
    progress: <Text>progress-node</Text>,
    ...overrides,
  };
}

describe('EntityTileCardContent', () => {
  beforeEach(() => resetStub());

  it('renders entity name, icon badge, badge cluster and progress node', async () => {
    const view = await render(<EntityTileCardContent {...baseProps()} />);

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(view.getByText('progress-node')).toBeTruthy();
    expect(view.getByTestId('tile-badge-cluster')).toBeTruthy();
  });

  it('renders a collection pill only for list entities and omits it for collections', async () => {
    const listView = await render(
      <EntityTileCardContent
        {...baseProps({
          entity: { ...LIST, collection: { name: 'Shopping', color: '#A855F7' } },
        })}
      />,
    );
    expect(listView.getByText('Shopping')).toBeTruthy();
    expect(listView.getByTestId('tile-collection')).toBeTruthy();

    const collectionView = await render(
      <EntityTileCardContent
        {...baseProps({ entity: COLLECTION, reserveCollectionLine: true })}
      />,
    );
    expect(collectionView.queryByTestId('tile-collection')).toBeNull();
  });

  it('reflects numeric, pinned and card selection-chip states in the badge cluster', async () => {
    const numeric = await render(
      <EntityTileCardContent
        {...baseProps({ entity: { ...LIST, listKind: 'numeric', pinned: 1 } })}
      />,
    );
    expect(numeric.getByLabelText('Numeric')).toBeTruthy();
    expect(numeric.getByLabelText('Pinned')).toBeTruthy();
    expect(numeric.getByText('list-outline')).toBeTruthy();

    const selecting = await render(
      <EntityTileCardContent
        {...baseProps({
          entity: { ...LIST, pinned: 1 },
          selectMode: true,
          selected: true,
        })}
      />,
    );
    expect(selecting.queryByText('list-outline')).toBeNull();
    expect(selecting.queryByLabelText('Numeric')).toBeNull();
    expect(selecting.getByLabelText('Pinned')).toBeTruthy();
  });

  it('renders the lock badge for a locked entity and omits it when unlocked', async () => {
    const locked = await render(
      <EntityTileCardContent
        {...baseProps({ entity: { ...LIST, locked: true } })}
      />,
    );
    expect(locked.getByTestId('tile-lock')).toBeTruthy();

    const unlocked = await render(<EntityTileCardContent {...baseProps()} />);
    expect(unlocked.queryByTestId('tile-lock')).toBeNull();
  });

  it('updates entity fields, selection state and progress on rerender', async () => {
    const view = await render(<EntityTileCardContent {...baseProps()} />);

    await view.rerender(
      <EntityTileCardContent
        entity={{
          ...COLLECTION,
          name: 'Travel',
          icon: 'airplane-outline',
          pinned: 1,
        }}
        selectMode
        selected
        reserveCollectionLine={false}
        progress={<Text>new-progress</Text>}
      />,
    );

    expect(view.queryByText('Groceries')).toBeNull();
    expect(view.getByText('Travel')).toBeTruthy();
    expect(view.getByText('airplane-outline')).toBeTruthy();
    expect(view.getByText('new-progress')).toBeTruthy();
    expect(view.getByLabelText('Pinned')).toBeTruthy();
  });
});
