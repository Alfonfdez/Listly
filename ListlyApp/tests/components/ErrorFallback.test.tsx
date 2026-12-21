import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import ErrorFallback from '../../src/components/ErrorFallback';
import { resetStub, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL } from '../../src/components/componentStyles';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';
import { TEXT_SIZES } from '../../src/constants/types';

describe('ErrorFallback', () => {
  beforeEach(() => resetStub());

  it('renders the localized title, message, retry button and alert icon', async () => {
    const view = await render(<ErrorFallback onRetry={vi.fn()} />);

    expect(view.getByText(en.error_boundary_title)).toBeTruthy();
    expect(view.getByText(en.error_boundary_message)).toBeTruthy();
    expect(view.getByRole('button', { name: en.error_boundary_retry })).toBeTruthy();
    expect(view.getByText(ICONS.alertCircle)).toBeTruthy();
  });

  it('calls onRetry when the retry button is pressed', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const view = await render(<ErrorFallback onRetry={onRetry} />);

    await user.press(view.getByRole('button', { name: en.error_boundary_retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('applies theme colors and type roles to the title, message and button text', async () => {
    setConfig({ textSize: TEXT_SIZES.large });
    const view = await render(<ErrorFallback onRetry={vi.fn()} />);
    const title = view.getByText(en.error_boundary_title);
    const message = view.getByText(en.error_boundary_message);
    const button = view.getByRole('button', { name: en.error_boundary_retry });
    const buttonText = within(button).getByText(en.error_boundary_retry);
    const scale = TEXT_SIZE_SCALE[TEXT_SIZES.large];

    expect(flattenStyle(title.props.style)).toMatchObject({
      color: darkColors.text,
      fontSize: Math.round(TYPE_SCALE.heading * scale),
      fontWeight: FONT_WEIGHT.bold,
    });
    expect(flattenStyle(message.props.style)).toMatchObject({
      color: darkColors.textSecondary,
      fontSize: Math.round(TYPE_SCALE.body * scale),
      fontWeight: FONT_WEIGHT.medium,
    });
    expect(flattenStyle(button.props.style).backgroundColor).toBe(darkColors.primary);
    expect(flattenStyle(buttonText.props.style)).toMatchObject({
      color: darkColors.background,
      fontSize: Math.round(TYPE_SCALE.control * scale),
      fontWeight: FONT_WEIGHT.semibold,
    });
  });

  it('applies the container and button layout metrics', async () => {
    const view = await render(<ErrorFallback onRetry={vi.fn()} />);
    const button = view.getByRole('button', { name: en.error_boundary_retry });
    const buttonStyle = flattenStyle(button.props.style);
    const rootStyle = flattenStyle(view.toJSON()?.props?.style);

    expect(rootStyle).toMatchObject({
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      gap: 12,
    });
    expect(buttonStyle).toMatchObject({
      marginTop: 8,
      borderRadius: BUTTON_BORDER_RADIUS,
      paddingVertical: BUTTON_PADDING_VERTICAL,
      paddingHorizontal: 24,
    });
  });

  it('uses the latest onRetry callback after rerender', async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const next = vi.fn();
    const view = await render(<ErrorFallback onRetry={first} />);

    await view.rerender(<ErrorFallback onRetry={next} />);
    await user.press(view.getByRole('button', { name: en.error_boundary_retry }));
    expect(first).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledTimes(1);
  });
});
