import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotoSharedCaption from '../../../src/components/photos/PhotoSharedCaption';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import { PHOTO_LIBRARY_METRICS } from '../../../src/constants/layout';
import { FONT_WEIGHT } from '../../../src/constants/typography';

function baseProps(overrides: Partial<Parameters<typeof PhotoSharedCaption>[0]> = {}) {
  return {
    testID: 'photos-owners-1-0',
    caption: 'Also in Bread',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoSharedCaption', () => {
  beforeEach(() => resetStub());

  it('renders the caption button with role and accessibility label', async () => {
    const view = await render(<PhotoSharedCaption {...baseProps()} />);
    const button = view.getByTestId('photos-owners-1-0');

    expect(button.props.accessibilityRole).toBe('button');
    expect(button.props.accessibilityLabel).toBe('Also in Bread');
    expect(view.getByText('Also in Bread')).toBeTruthy();
  });

  it('calls onPress when pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSharedCaption {...props} />);

    await user.press(view.getByTestId('photos-owners-1-0'));
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('uses the primary semibold caption style', async () => {
    const view = await render(<PhotoSharedCaption {...baseProps()} />);
    const text = view.getByText('Also in Bread');
    const style = flattenStyle(text.props.style);

    expect(style.color).toBe(darkColors.primary);
    expect(style.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(style.textAlign).toBe('center');
  });

  it('caps the caption to the shared caption line limit', async () => {
    const view = await render(<PhotoSharedCaption {...baseProps()} />);
    const text = view.getByText('Also in Bread');

    expect(text.props.numberOfLines).toBe(PHOTO_LIBRARY_METRICS.sharedCaptionLines);
    expect(flattenStyle(view.getByTestId('photos-owners-1-0').props.style).width).toBe('100%');
  });

  it('updates caption, testID and callback on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<PhotoSharedCaption {...first} />);
    expect(view.getByText('Also in Bread')).toBeTruthy();

    const next = baseProps({
      testID: 'photos-owners-2-1',
      caption: 'Also in Work',
      onPress: vi.fn(),
    });
    await view.rerender(<PhotoSharedCaption {...next} />);
    const button = view.getByTestId('photos-owners-2-1');

    expect(button.props.accessibilityLabel).toBe('Also in Work');
    expect(view.getByText('Also in Work')).toBeTruthy();
    await user.press(button);
    expect(first.onPress).not.toHaveBeenCalled();
    expect(next.onPress).toHaveBeenCalledTimes(1);
  });
});
