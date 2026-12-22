import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import MissingPhotosActions from '../../../src/components/photos/MissingPhotosActions';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { PHOTO_TEST_IDS } from '../../../src/components/photos/testIds';
import { darkColors } from '../../../src/constants/themes';
import { withAlpha } from '../../../src/utils/color';
import { ALPHA_TINT } from '../../../src/components/componentStyles';
import { en } from '../../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof MissingPhotosActions>[0]> = {}) {
  return {
    missingOnly: false,
    onToggleFilter: vi.fn(),
    onRemove: vi.fn(),
    ...overrides,
  };
}

describe('MissingPhotosActions', () => {
  beforeEach(() => resetStub());

  it('renders the show-missing toggle and remove button with localized labels', async () => {
    const view = await render(<MissingPhotosActions {...baseProps()} />);
    const toggle = view.getByTestId(PHOTO_TEST_IDS.missingToggle);
    const remove = view.getByTestId(PHOTO_TEST_IDS.removeMissing);

    expect(toggle.props.accessibilityLabel).toBe(en.photos_show_missing);
    expect(toggle.props.accessibilityState).toEqual({ selected: false });
    expect(within(toggle).getByText(en.photos_show_missing)).toBeTruthy();
    expect(remove.props.accessibilityLabel).toBe(en.photos_remove_missing);
    expect(within(remove).getByText(en.photos_remove_missing)).toBeTruthy();
  });

  it('renders the show-all state with warning tint when the filter is active', async () => {
    const view = await render(<MissingPhotosActions {...baseProps({ missingOnly: true })} />);
    const toggle = view.getByTestId(PHOTO_TEST_IDS.missingToggle);
    const style = flattenStyle(toggle.props.style);

    expect(toggle.props.accessibilityLabel).toBe(en.photos_show_all);
    expect(toggle.props.accessibilityState).toEqual({ selected: true });
    expect(within(toggle).getByText(en.photos_show_all)).toBeTruthy();
    expect(style.borderColor).toBe(darkColors.warning);
    expect(style.backgroundColor).toBe(withAlpha(darkColors.warning, ALPHA_TINT));
    expect(flattenStyle(within(toggle).getByText(en.photos_show_all).props.style).color).toBe(
      darkColors.warning,
    );
  });

  it('forwards toggle and remove presses', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<MissingPhotosActions {...props} />);

    await user.press(view.getByTestId(PHOTO_TEST_IDS.missingToggle));
    await user.press(view.getByTestId(PHOTO_TEST_IDS.removeMissing));

    expect(props.onToggleFilter).toHaveBeenCalledTimes(1);
    expect(props.onRemove).toHaveBeenCalledTimes(1);
  });

  it('styles the remove action red and the inactive toggle neutral', async () => {
    const view = await render(<MissingPhotosActions {...baseProps()} />);
    const toggle = view.getByTestId(PHOTO_TEST_IDS.missingToggle);
    const remove = view.getByTestId(PHOTO_TEST_IDS.removeMissing);
    const toggleStyle = flattenStyle(toggle.props.style);
    const removeStyle = flattenStyle(remove.props.style);

    expect(toggleStyle.borderColor).toBe(darkColors.border);
    expect(toggleStyle.backgroundColor).toBe(darkColors.surface);
    expect(flattenStyle(within(toggle).getByText(en.photos_show_missing).props.style).color).toBe(
      darkColors.text,
    );
    expect(removeStyle.borderColor).toBe(darkColors.red);
    expect(removeStyle.backgroundColor).toBe(withAlpha(darkColors.red, ALPHA_TINT));
    expect(flattenStyle(within(remove).getByText(en.photos_remove_missing).props.style).color).toBe(
      darkColors.red,
    );
  });

  it('updates labels and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<MissingPhotosActions {...first} />);

    const nextToggle = vi.fn();
    const nextRemove = vi.fn();
    await view.rerender(
      <MissingPhotosActions missingOnly onToggleFilter={nextToggle} onRemove={nextRemove} />,
    );
    const toggle = view.getByTestId(PHOTO_TEST_IDS.missingToggle);
    expect(within(toggle).getByText(en.photos_show_all)).toBeTruthy();
    expect(flattenStyle(toggle.props.style).borderColor).toBe(darkColors.warning);

    await user.press(toggle);
    await user.press(view.getByTestId(PHOTO_TEST_IDS.removeMissing));
    expect(first.onToggleFilter).not.toHaveBeenCalled();
    expect(first.onRemove).not.toHaveBeenCalled();
    expect(nextToggle).toHaveBeenCalledTimes(1);
    expect(nextRemove).toHaveBeenCalledTimes(1);
  });
});
