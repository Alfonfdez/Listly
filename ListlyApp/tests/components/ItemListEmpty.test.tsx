import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ItemListEmpty from '../../src/components/ItemListEmpty';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS } from '../../src/constants/icons';
import { TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ItemListEmpty>[0]> = {}) {
  return {
    noResults: false,
    emptyIcon: ICONS.list,
    ...overrides,
  };
}

describe('ItemListEmpty', () => {
  beforeEach(() => resetStub());

  it('renders the search icon and no-results message only when noResults is true', async () => {
    const view = await render(<ItemListEmpty {...baseProps({ noResults: true })} />);

    expect(view.getByText(ICONS.search)).toBeTruthy();
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByText(en.item_empty)).toBeNull();
    expect(view.queryByText(en.item_empty_hint)).toBeNull();
  });

  it('renders the passed empty icon, empty message and hint when there are no results filter', async () => {
    const view = await render(<ItemListEmpty {...baseProps({ emptyIcon: ICONS.collection })} />);

    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText(en.item_empty)).toBeTruthy();
    expect(view.getByText(en.item_empty_hint)).toBeTruthy();
    expect(view.queryByText(en.home_no_results)).toBeNull();
  });

  it('updates the empty icon when emptied with a different icon', async () => {
    const view = await render(<ItemListEmpty {...baseProps({ emptyIcon: ICONS.list })} />);
    expect(view.getByText(ICONS.list)).toBeTruthy();

    await view.rerender(<ItemListEmpty {...baseProps({ emptyIcon: ICONS.collection })} />);
    expect(view.queryByText(ICONS.list)).toBeNull();
    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText(en.item_empty)).toBeTruthy();
  });

  it('applies theme color and configured text-size scaling to message and hint', async () => {
    setConfig({ textSize: 'large' });
    setColors({ textSecondary: '#A0A0A0' });
    const view = await render(<ItemListEmpty {...baseProps()} />);
    const message = view.getByText(en.item_empty);
    const hint = view.getByText(en.item_empty_hint);
    const messageStyle = flattenStyle(message.props.style);
    const hintStyle = flattenStyle(hint.props.style);

    expect(messageStyle.color).toBe('#A0A0A0');
    expect(messageStyle.fontSize).toBe(
      Math.round(TYPE_SCALE.subtitle * TEXT_SIZE_SCALE.large),
    );
    expect(hintStyle.color).toBe('#A0A0A0');
    expect(hintStyle.fontSize).toBe(Math.round(TYPE_SCALE.label * TEXT_SIZE_SCALE.large));
  });

  it('toggles between no-results and empty states on rerender', async () => {
    const view = await render(<ItemListEmpty {...baseProps()} />);
    expect(view.getByText(en.item_empty_hint)).toBeTruthy();

    await view.rerender(<ItemListEmpty {...baseProps({ noResults: true })} />);
    expect(view.queryByText(en.item_empty)).toBeNull();
    expect(view.queryByText(en.item_empty_hint)).toBeNull();
    expect(view.getByText(ICONS.search)).toBeTruthy();
    expect(view.getByText(en.home_no_results)).toBeTruthy();

    await view.rerender(
      <ItemListEmpty {...baseProps({ noResults: false, emptyIcon: ICONS.collection })} />,
    );
    expect(view.queryByText(en.home_no_results)).toBeNull();
    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText(en.item_empty_hint)).toBeTruthy();
  });
});
