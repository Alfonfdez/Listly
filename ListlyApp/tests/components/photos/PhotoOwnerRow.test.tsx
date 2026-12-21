import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotoOwnerRow from '../../../src/components/photos/PhotoOwnerRow';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { FIELD_BOX } from '../../../src/components/componentStyles';
import { PHOTO_CARD_METRICS } from '../../../src/constants/layout';
import { FONT_WEIGHT, TYPE_SCALE } from '../../../src/constants/typography';
import { ICONS } from '../../../src/constants/icons';
import { darkColors } from '../../../src/constants/themes';
import type { PhotoOwner } from '../../../src/utils/photoLibrary';

const OWNER: PhotoOwner = { listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' };

function baseProps(overrides: Partial<Parameters<typeof PhotoOwnerRow>[0]> = {}) {
  return {
    owner: OWNER,
    selected: false,
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoOwnerRow', () => {
  beforeEach(() => resetStub());

  it('renders the item and list names with button role, label and chevron', async () => {
    const view = await render(<PhotoOwnerRow {...baseProps()} />);
    const row = view.getByLabelText('Groceries, Milk');

    expect(row.props.accessibilityRole).toBe('button');
    expect(within(row).getByText('Milk')).toBeTruthy();
    expect(within(row).getByText('Groceries')).toBeTruthy();
    expect(view.getByText(ICONS.chevronForward)).toBeTruthy();
  });

  it('highlights the selected row border with the primary color', async () => {
    const view = await render(<PhotoOwnerRow {...baseProps()} />);
    expect(flattenStyle(view.getByLabelText('Groceries, Milk').props.style).borderColor).toBe(
      darkColors.border,
    );

    await view.rerender(<PhotoOwnerRow {...baseProps({ selected: true })} />);
    expect(flattenStyle(view.getByLabelText('Groceries, Milk').props.style).borderColor).toBe(
      darkColors.primary,
    );
  });

  it('applies the row and text-column metrics from the shared layout tokens', async () => {
    const view = await render(<PhotoOwnerRow {...baseProps()} />);
    const row = view.getByLabelText('Groceries, Milk');
    const rowStyle = flattenStyle(row.props.style);
    const textStyle = flattenStyle(within(row).getByText('Milk').parent?.props.style);

    expect(rowStyle).toMatchObject({
      flexDirection: 'row',
      alignItems: 'center',
      gap: PHOTO_CARD_METRICS.owners.rowInnerGap,
      ...FIELD_BOX,
    });
    expect(textStyle).toMatchObject({
      flex: 1,
      gap: PHOTO_CARD_METRICS.owners.textGap,
    });
  });

  it('styles the item and list text with their roles and single-line limits', async () => {
    const view = await render(<PhotoOwnerRow {...baseProps()} />);
    const row = view.getByLabelText('Groceries, Milk');
    const item = within(row).getByText('Milk');
    const list = within(row).getByText('Groceries');
    const itemStyle = flattenStyle(item.props.style);
    const listStyle = flattenStyle(list.props.style);

    expect(item.props.numberOfLines).toBe(1);
    expect(list.props.numberOfLines).toBe(1);
    expect(itemStyle.color).toBe(darkColors.text);
    expect(itemStyle.fontSize).toBe(TYPE_SCALE.body);
    expect(itemStyle.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(listStyle.color).toBe(darkColors.textSecondary);
    expect(listStyle.fontSize).toBe(TYPE_SCALE.caption);
    expect(listStyle.fontWeight).toBe(FONT_WEIGHT.medium);
  });

  it('forwards presses and updates owner, selection and callback on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<PhotoOwnerRow {...first} />);

    await user.press(view.getByLabelText('Groceries, Milk'));
    expect(first.onPress).toHaveBeenCalledTimes(1);

    const nextPress = vi.fn();
    await view.rerender(
      <PhotoOwnerRow
        owner={{ listId: 2, listName: 'Work', itemId: 2, itemName: 'Bread' }}
        selected
        onPress={nextPress}
      />,
    );
    const nextRow = view.getByLabelText('Work, Bread');
    expect(within(nextRow).getByText('Bread')).toBeTruthy();
    expect(flattenStyle(nextRow.props.style).borderColor).toBe(darkColors.primary);
    await user.press(nextRow);
    expect(first.onPress).toHaveBeenCalledTimes(1);
    expect(nextPress).toHaveBeenCalledTimes(1);
  });
});
