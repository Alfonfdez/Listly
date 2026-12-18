import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ItemRowCheckSlot from '../../src/components/ItemRowCheckSlot';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { ICONS, ICON_SIZES } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function baseProps(overrides: Partial<Parameters<typeof ItemRowCheckSlot>[0]> = {}) {
  return {
    selectMode: false,
    selected: false,
    isDone: false,
    ...overrides,
  };
}

describe('ItemRowCheckSlot', () => {
  beforeEach(() => resetStub());

  it('renders the outlined completion icon with border color, xl size and right margin', async () => {
    const view = await render(<ItemRowCheckSlot {...baseProps()} />);
    const icon = view.getByText(ICONS.ellipseOutline);

    expect(icon.props.size).toBe(ICON_SIZES.xl);
    expect(icon.props.color).toBe(darkColors.border);
    expect(flattenStyle(icon.props.style).marginRight).toBe(2);
    expect(view.queryByText(ICONS.checkmarkCircle)).toBeNull();
  });

  it('renders the filled completion icon with green color, xl size and right margin', async () => {
    const view = await render(<ItemRowCheckSlot {...baseProps({ isDone: true })} />);
    const icon = view.getByText(ICONS.checkmarkCircle);

    expect(icon.props.size).toBe(ICON_SIZES.xl);
    expect(icon.props.color).toBe(darkColors.green);
    expect(flattenStyle(icon.props.style).marginRight).toBe(2);
    expect(view.queryByText(ICONS.ellipseOutline)).toBeNull();
  });

  it('renders the outline selection checkbox in select mode when unselected', async () => {
    const view = await render(
      <ItemRowCheckSlot {...baseProps({ selectMode: true, selected: false })} />,
    );
    const icon = view.getByText(ICONS.checkbox);

    expect(icon.props.size).toBe(ICON_SIZES.xl);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(view.queryByText(ICONS.ellipseOutline)).toBeNull();
    expect(view.queryByText(ICONS.checkmarkCircle)).toBeNull();
  });

  it('renders the filled selection checkbox in select mode when selected', async () => {
    const view = await render(
      <ItemRowCheckSlot {...baseProps({ selectMode: true, selected: true })} />,
    );
    const icon = view.getByText(ICONS.checkboxFilled);

    expect(icon.props.size).toBe(ICON_SIZES.xl);
    expect(icon.props.color).toBe(darkColors.primary);
    expect(view.queryByText(ICONS.checkbox)).toBeNull();
    expect(view.queryByText(ICONS.ellipseOutline)).toBeNull();
  });

  it('swaps icons correctly across normal and select-mode rerenders', async () => {
    const props = baseProps();
    const view = await render(<ItemRowCheckSlot {...props} />);
    expect(view.getByText(ICONS.ellipseOutline)).toBeTruthy();

    await view.rerender(<ItemRowCheckSlot {...props} isDone />);
    expect(view.getByText(ICONS.checkmarkCircle)).toBeTruthy();

    await view.rerender(<ItemRowCheckSlot {...props} isDone selectMode selected />);
    expect(view.getByText(ICONS.checkboxFilled)).toBeTruthy();

    await view.rerender(<ItemRowCheckSlot {...props} isDone selectMode selected={false} />);
    expect(view.getByText(ICONS.checkbox)).toBeTruthy();
    expect(view.queryByText(ICONS.checkboxFilled)).toBeNull();
  });
});
