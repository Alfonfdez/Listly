import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotoSectionTile from '../../src/components/PhotoSectionTile';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS, CARD_BORDER_RADIUS } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof PhotoSectionTile>[0]> = {}) {
  return {
    uri: 'data:image/a',
    size: 64,
    backgroundColor: darkColors.surface,
    removeBadgeSize: 20,
    removeIconSize: 12,
    badgeOffset: -5,
    removeLabel: 'Remove photo',
    onRemove: vi.fn(),
    ...overrides,
  };
}

describe('PhotoSectionTile', () => {
  beforeEach(() => resetStub());

  it('renders the photo image with passed uri, size and background', async () => {
    const view = await render(<PhotoSectionTile {...baseProps()} />);
    const image = view.getByTestId('photo-section-tile-image');
    const tileStyle = flattenStyle(image.parent?.props.style);

    expect(image.props.source).toEqual([{ uri: 'data:image/a' }]);
    expect(tileStyle.width).toBe(64);
    expect(tileStyle.height).toBe(64);
    expect(tileStyle.backgroundColor).toBe(darkColors.surface);
  });

  it('applies the rounded photo button and thumbnail styles', async () => {
    const view = await render(<PhotoSectionTile {...baseProps()} />);
    const image = view.getByTestId('photo-section-tile-image');
    const tileStyle = flattenStyle(image.parent?.props.style);
    const thumbStyle = flattenStyle(image.props.style);
    const wrapperStyle = flattenStyle(
      view.getByLabelText('Remove photo').parent?.props.style,
    );

    expect(wrapperStyle.position).toBe('relative');
    expect(tileStyle.borderRadius).toBe(CARD_BORDER_RADIUS);
    expect(tileStyle.borderWidth).toBe(2);
    expect(tileStyle.alignItems).toBe('center');
    expect(tileStyle.justifyContent).toBe('center');
    expect(tileStyle.overflow).toBe('hidden');
    expect(thumbStyle.width).toBe('100%');
    expect(thumbStyle.height).toBe('100%');
    expect(thumbStyle.borderRadius).toBe(BUTTON_BORDER_RADIUS);
  });

  it('renders the remove button with badge geometry and themed close glyph', async () => {
    const view = await render(<PhotoSectionTile {...baseProps()} />);
    const button = view.getByLabelText('Remove photo');
    const style = flattenStyle(button.props.style);
    const glyph = within(button).getByText(ICONS.closeFilled);

    expect(button.props.accessibilityRole).toBe('button');
    expect(style.position).toBe('absolute');
    expect(style.top).toBe(-5);
    expect(style.right).toBe(-5);
    expect(style.width).toBe(20);
    expect(style.height).toBe(20);
    expect(style.borderRadius).toBe(10);
    expect(style.backgroundColor).toBe(darkColors.red);
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('center');
    expect(style.zIndex).toBe(1);
    expect(glyph.props.size).toBe(12);
    expect(glyph.props.color).toBe(darkColors.background);
  });

  it('calls onRemove when the remove button is pressed', async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const view = await render(<PhotoSectionTile {...baseProps({ onRemove })} />);

    await user.press(view.getByLabelText('Remove photo'));
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it('updates uri, geometry, colors, label and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstRemove = vi.fn();
    const secondRemove = vi.fn();
    const props = baseProps({ onRemove: firstRemove });
    const view = await render(<PhotoSectionTile {...props} />);

    await view.rerender(
      <PhotoSectionTile
        {...props}
        uri="data:image/b"
        size={48}
        backgroundColor={darkColors.background}
        removeBadgeSize={18}
        removeIconSize={10}
        badgeOffset={-4}
        removeLabel="Delete photo"
        onRemove={secondRemove}
      />,
    );
    const image = view.getByTestId('photo-section-tile-image');
    const tileStyle = flattenStyle(image.parent?.props.style);
    const button = view.getByLabelText('Delete photo');
    const buttonStyle = flattenStyle(button.props.style);

    expect(view.queryByLabelText('Remove photo')).toBeNull();
    expect(image.props.source).toEqual([{ uri: 'data:image/b' }]);
    expect(tileStyle.width).toBe(48);
    expect(tileStyle.height).toBe(48);
    expect(tileStyle.backgroundColor).toBe(darkColors.background);
    expect(buttonStyle.top).toBe(-4);
    expect(buttonStyle.right).toBe(-4);
    expect(buttonStyle.width).toBe(18);
    expect(buttonStyle.borderRadius).toBe(9);
    expect(within(button).getByText(ICONS.closeFilled).props.size).toBe(10);
    await user.press(button);
    expect(firstRemove).not.toHaveBeenCalled();
    expect(secondRemove).toHaveBeenCalledTimes(1);
  });
});
