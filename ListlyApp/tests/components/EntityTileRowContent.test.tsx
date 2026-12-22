import { beforeEach, describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import EntityTileRowContent from '../../src/components/EntityTileRowContent';
import type { TileEntity } from '../../src/components/EntityTileCardContent';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';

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
  overrides: Partial<Parameters<typeof EntityTileRowContent>[0]> = {},
): Parameters<typeof EntityTileRowContent>[0] {
  return {
    entity: LIST,
    selectMode: false,
    selected: false,
    reserveCollectionLine: false,
    progress: <Text>progress-node</Text>,
    progressSlotWidth: 60,
    ...overrides,
  };
}

describe('EntityTileRowContent', () => {
  beforeEach(() => resetStub());

  it('renders name, icon, progress and badge wrap without a checkbox in normal mode', async () => {
    const view = await render(<EntityTileRowContent {...baseProps()} />);

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(view.getByText('progress-node')).toBeTruthy();
    expect(view.getByTestId('tile-badge-cluster')).toBeTruthy();
    expect(view.queryByText(ICONS.checkbox)).toBeNull();
    expect(view.queryByText(ICONS.checkboxFilled)).toBeNull();
  });

  it('renders the selection checkbox reflecting selected state in select mode', async () => {
    const props = baseProps({ selectMode: true, selected: false });
    const view = await render(<EntityTileRowContent {...props} />);
    expect(view.getByText(ICONS.checkbox)).toBeTruthy();

    await view.rerender(<EntityTileRowContent {...props} selected />);
    expect(view.getByText(ICONS.checkboxFilled)).toBeTruthy();
    expect(view.queryByText(ICONS.checkbox)).toBeNull();
  });

  it('reflects numeric/pinned badge state and applies progress slot width', async () => {
    const view = await render(
      <EntityTileRowContent
        {...baseProps({
          entity: { ...LIST, listKind: 'numeric', pinned: 1 },
          progressSlotWidth: 72,
        })}
      />,
    );
    const slot = view.getByTestId('tile-progress-slot');

    expect(view.getByLabelText('Numeric')).toBeTruthy();
    expect(view.getByLabelText('Pinned')).toBeTruthy();
    expect(flattenStyle(slot.props.style).width).toBe(72);
    expect(view.getByText('progress-node')).toBeTruthy();
  });

  it('renders a collection pill for list entities and omits it for collections', async () => {
    const listView = await render(
      <EntityTileRowContent
        {...baseProps({
          entity: { ...LIST, collection: { name: 'Shopping', color: '#A855F7' } },
        })}
      />,
    );
    expect(listView.getByText('Shopping')).toBeTruthy();
    expect(listView.getByTestId('tile-collection')).toBeTruthy();

    const collectionView = await render(
      <EntityTileRowContent
        {...baseProps({ entity: COLLECTION, reserveCollectionLine: true })}
      />,
    );
    expect(collectionView.queryByTestId('tile-collection')).toBeNull();
  });

  it('updates entity, selection state, progress node and width on rerender', async () => {
    const view = await render(<EntityTileRowContent {...baseProps()} />);

    await view.rerender(
      <EntityTileRowContent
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
        progressSlotWidth={84}
      />,
    );

    expect(view.queryByText('Groceries')).toBeNull();
    expect(view.getByText('Travel')).toBeTruthy();
    expect(view.getByText('airplane-outline')).toBeTruthy();
    expect(view.getByText('new-progress')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('tile-progress-slot').props.style).width).toBe(84);
    expect(view.getByText(ICONS.checkboxFilled)).toBeTruthy();
  });
});
