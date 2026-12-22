import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import { TileCollection } from '../../src/components/TileCollection';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { NBSP } from '../../src/constants/text';
import { darkColors } from '../../src/constants/themes';
import { contrastInk } from '../../src/utils/color';

const LIGHT = '#FDE047';
const DARK = '#0F172A';

describe('TileCollection', () => {
  beforeEach(() => resetStub());

  it('renders the pill with collection name, icon, background color and contrast ink', async () => {
    const view = await render(
      <TileCollection collection={{ name: 'Shopping', color: LIGHT }} />,
    );
    const row = view.getByTestId('tile-collection');
    const pill = view.getByTestId('tile-collection-pill');
    const icon = within(row).getByText(ICONS.collection);
    const label = within(row).getByText('Shopping');

    expect(flattenStyle(row.props.style).flexDirection).toBe('row');
    expect(flattenStyle(pill.props.style).flexDirection).toBe('row');
    expect(flattenStyle(pill.props.style).backgroundColor).toBe(LIGHT);
    expect(icon.props.color).toBe(contrastInk(LIGHT));
    expect(flattenStyle(label.props.style).color).toBe(contrastInk(LIGHT));
  });

  it('limits the collection name to one line and uses the small collection icon', async () => {
    const view = await render(
      <TileCollection collection={{ name: 'Shopping', color: DARK }} />,
    );
    const label = view.getByText('Shopping');
    const icon = view.getByText(ICONS.collection);

    expect(label.props.numberOfLines).toBe(1);
    expect(icon.props.size).toBe(10);
  });

  it('renders nothing when no collection is provided and reserveLine is false', async () => {
    const view = await render(<TileCollection />);
    expect(view.queryByTestId('tile-collection')).toBeNull();
  });

  it('keeps a hidden reserved line with NBSP and secondary ink when reserveLine is true', async () => {
    const view = await render(<TileCollection reserveLine />);
    const row = view.getByTestId('tile-collection', { includeHiddenElements: true });
    const icon = view.getByText(ICONS.collection, { includeHiddenElements: true });
    const label = view.getByText(NBSP, { includeHiddenElements: true });

    expect(flattenStyle(row.props.style).opacity).toBe(0);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(flattenStyle(label.props.style).color).toBe(darkColors.textSecondary);
  });

  it('updates name/color/ink and removes the pill on rerender', async () => {
    const view = await render(
      <TileCollection collection={{ name: 'Shopping', color: LIGHT }} />,
    );
    expect(flattenStyle(view.getByTestId('tile-collection-pill').props.style).backgroundColor).toBe(LIGHT);

    await view.rerender(
      <TileCollection collection={{ name: 'Travel', color: DARK }} />,
    );
    const pill = view.getByTestId('tile-collection-pill');
    const label = view.getByText('Travel');
    expect(view.queryByText('Shopping')).toBeNull();
    expect(flattenStyle(pill.props.style).backgroundColor).toBe(DARK);
    expect(flattenStyle(label.props.style).color).toBe(contrastInk(DARK));

    await view.rerender(<TileCollection collection={undefined} reserveLine={false} />);
    expect(view.queryByTestId('tile-collection')).toBeNull();
  });
});
