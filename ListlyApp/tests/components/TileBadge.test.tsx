import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import { TileBadge } from '../../src/components/TileBadge';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { TILE_BADGE_SIZE } from '../../src/components/tileStyles';
import { contrastInk } from '../../src/utils/color';

const LIGHT = '#FDE047';
const DARK = '#0F172A';

function baseProps(overrides: Partial<Parameters<typeof TileBadge>[0]> = {}) {
  return {
    icon: 'cart-outline',
    color: LIGHT,
    locked: false,
    ...overrides,
  };
}

describe('TileBadge', () => {
  beforeEach(() => resetStub());

  it('renders the entity icon badge with passed color, tile badge size and contrast ink', async () => {
    const view = await render(<TileBadge {...baseProps()} />);
    const badge = view.getByTestId('entity-icon-badge');
    const icon = view.getByText('cart-outline');

    expect(flattenStyle(badge.props.style).width).toBe(TILE_BADGE_SIZE);
    expect(flattenStyle(badge.props.style).height).toBe(TILE_BADGE_SIZE);
    expect(icon.props.color).toBe(contrastInk(LIGHT));
    expect(icon.props.size).toBe(ICON_SIZES.lg);
  });

  it('applies the badge wrap layout and omits the lock overlay when unlocked', async () => {
    const view = await render(<TileBadge {...baseProps()} />);
    const wrap = flattenStyle(view.getByTestId('entity-icon-badge').parent?.props.style);

    expect(wrap.width).toBe(TILE_BADGE_SIZE);
    expect(wrap.height).toBe(TILE_BADGE_SIZE);
    expect(wrap.position).toBe('relative');
    expect(view.queryByTestId('tile-lock')).toBeNull();
  });

  it('renders the locked overlay with surface/border colors, secondary lock icon and non-accessible flag', async () => {
    const view = await render(<TileBadge {...baseProps({ locked: true })} />);
    const lock = view.getByTestId('tile-lock');
    const icon = within(lock).getByText(ICONS.lockFilled, { includeHiddenElements: true });

    expect(lock.props.accessible).toBe(false);
    expect(flattenStyle(lock.props.style).backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(lock.props.style).borderColor).toBe(darkColors.border);
    expect(icon.props.size).toBe(10);
    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('updates entity icon/color and lock overlay on rerender', async () => {
    const props = baseProps();
    const view = await render(<TileBadge {...props} />);

    await view.rerender(
      <TileBadge icon="folder-outline" color={DARK} locked />,
    );
    expect(view.queryByText('cart-outline')).toBeNull();
    expect(view.getByText('folder-outline')).toBeTruthy();
    expect(view.getByTestId('tile-lock')).toBeTruthy();

    await view.rerender(
      <TileBadge icon="folder-outline" color={DARK} locked={false} />,
    );
    expect(view.queryByTestId('tile-lock')).toBeNull();
  });

  it('uses contrast-adjusted ink across light and dark colors on rerender', async () => {
    const props = baseProps();
    const view = await render(<TileBadge {...props} />);
    expect(view.getByText('cart-outline').props.color).toBe(contrastInk(LIGHT));

    await view.rerender(<TileBadge {...props} color={DARK} />);
    expect(view.getByText('cart-outline').props.color).toBe(contrastInk(DARK));
  });
});
