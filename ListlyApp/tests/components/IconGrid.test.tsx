import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub } from '../helpers/configStub';
import IconGrid from '../../src/components/IconGrid';
import { contrastInk } from '../../src/utils/color';
import { darkColors } from '../../src/constants/themes';

describe('IconGrid', () => {
  beforeEach(() => {
    resetStub();
  });

  it('previews the selected color with a readable icon ink', async () => {
    const view = await render(
      <IconGrid
        options={['list-outline', 'cart-outline']}
        selected="cart-outline"
        color="#FBBF24"
        onSelect={vi.fn()}
      />,
    );

    const selected = view.getByLabelText('cart-outline');
    expect(flattenStyle(selected.props.style).backgroundColor).toBe('#FBBF24');
    expect(view.getByText('cart-outline').props.color).toBe(contrastInk('#FBBF24'));

    const other = view.getByLabelText('list-outline');
    expect(flattenStyle(other.props.style).backgroundColor).toBe(darkColors.surface);
  });
});
