import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ItemRowTitle from '../../src/components/ItemRowTitle';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ItemRowTitle>[0]> = {}) {
  return {
    name: 'Tomates',
    isDone: false,
    selectMode: false,
    onEdit: vi.fn(),
    ...overrides,
  };
}

describe('ItemRowTitle', () => {
  beforeEach(() => resetStub());

  it('renders the name with subtitle sizing, line height, medium weight and two-line limit plus edit button', async () => {
    const view = await render(<ItemRowTitle {...baseProps()} />);
    const text = view.getByText('Tomates');
    const style = flattenStyle(text.props.style);

    expect(text.props.numberOfLines).toBe(2);
    expect(style.color).toBe(darkColors.text);
    expect(style.fontWeight).toBe(FONT_WEIGHT.medium);
    expect(typeof style.fontSize).toBe('number');
    expect(typeof style.lineHeight).toBe('number');
    expect(style.lineHeight).toBeGreaterThan(0);
    expect(view.getByLabelText(en.item_edit_title)).toBeTruthy();
  });

  it('dims a completed item name while keeping the edit button', async () => {
    const view = await render(<ItemRowTitle {...baseProps({ isDone: true })} />);
    const text = view.getByText('Tomates');

    expect(flattenStyle(text.props.style).color).toBe(darkColors.textSecondary);
    expect(view.getByLabelText(en.item_edit_title)).toBeTruthy();
  });

  it('hides the edit button in select mode and shows it again when exiting', async () => {
    const props = baseProps();
    const view = await render(<ItemRowTitle {...props} selectMode />);

    expect(view.queryByLabelText(en.item_edit_title)).toBeNull();
    expect(view.getByText('Tomates')).toBeTruthy();

    await view.rerender(<ItemRowTitle {...props} selectMode={false} />);
    expect(view.getByLabelText(en.item_edit_title)).toBeTruthy();
  });

  it('calls onEdit from the edit button', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemRowTitle {...props} />);

    await user.press(view.getByLabelText(en.item_edit_title));
    expect(props.onEdit).toHaveBeenCalledTimes(1);
  });

  it('updates name, state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstEdit = vi.fn();
    const secondEdit = vi.fn();
    const view = await render(
      <ItemRowTitle {...baseProps({ onEdit: firstEdit })} />,
    );

    await view.rerender(
      <ItemRowTitle
        name="Pan"
        isDone
        selectMode={false}
        onEdit={secondEdit}
      />,
    );

    expect(view.queryByText('Tomates')).toBeNull();
    const title = view.getByText('Pan');
    expect(flattenStyle(title.props.style).color).toBe(darkColors.textSecondary);
    const button = view.getByLabelText(en.item_edit_title);
    await user.press(button);
    expect(firstEdit).not.toHaveBeenCalled();
    expect(secondEdit).toHaveBeenCalledTimes(1);
  });
});
