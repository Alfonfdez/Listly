import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, userEvent, within } from '@testing-library/react-native';
import ModalFooterLayout from '../../src/components/ModalFooterLayout';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { MODAL_FOOTER_GAP, MODAL_FOOTER_TOP_MARGIN } from '../../src/components/componentStyles';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';

function rootStyle(view: Awaited<ReturnType<typeof render>>) {
  const tree = view.toJSON() as unknown as { props: { style: unknown } };
  return flattenStyle(tree.props.style);
}

describe('ModalFooterLayout', () => {
  beforeEach(() => resetStub());

  it('renders actions directly with the row layout when there is no danger action', async () => {
    const view = await render(
      <ModalFooterLayout
        stacked={false}
        borderTop={false}
        borderColor={darkColors.border}
        actions={<Text>Actions</Text>}
      />,
    );

    expect(view.getByText('Actions')).toBeTruthy();
    expect(view.queryByTestId('modal-footer-actions')).toBeNull();
    const style = rootStyle(view);
    expect(style.flexDirection).toBe('row');
    expect(style.gap).toBe(MODAL_FOOTER_GAP);
    expect(style.marginTop).toBe(MODAL_FOOTER_TOP_MARGIN);
  });

  it('renders the danger action first and wraps actions in the actions group', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const view = await render(
      <ModalFooterLayout
        dangerAction={{ label: 'Delete all', onPress: onDelete }}
        stacked={false}
        borderTop={false}
        borderColor={darkColors.border}
        actions={<Text>Actions</Text>}
      />,
    );

    const danger = view.getByLabelText('Delete all');
    const group = view.getByTestId('modal-footer-actions');
    expect(within(group).getByText('Actions')).toBeTruthy();
    expect(within(group).queryByLabelText('Delete all')).toBeNull();
    expect(flattenStyle(group.props.style)).toMatchObject({ flex: 1, flexDirection: 'row' });
    expect(rootStyle(view).justifyContent).toBe('space-between');
    await user.press(danger);
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it('stacks the row, danger action and actions group', async () => {
    const view = await render(
      <ModalFooterLayout
        dangerAction={{ label: 'Delete all', onPress: vi.fn() }}
        stacked
        borderTop={false}
        borderColor={darkColors.border}
        actions={<Text>Actions</Text>}
      />,
    );

    expect(rootStyle(view)).toMatchObject({ flexDirection: 'column', alignItems: 'stretch' });
    expect(flattenStyle(view.getByTestId('modal-footer-actions').props.style)).toMatchObject({
      flexDirection: 'column',
      alignItems: 'stretch',
      flex: 0,
    });
    expect(flattenStyle(view.getByLabelText('Delete all').props.style).width).toBe('100%');
  });

  it('applies the top border, padding and custom border color', async () => {
    const view = await render(
      <ModalFooterLayout
        stacked={false}
        borderTop
        borderColor="#123456"
        actions={<Text>Actions</Text>}
      />,
    );

    expect(rootStyle(view)).toMatchObject({
      borderTopWidth: 1,
      paddingTop: MODAL_FOOTER_TOP_MARGIN,
      marginTop: 0,
      borderTopColor: '#123456',
    });
  });

  it('forwards disabled, icon and press behavior to the danger action', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const view = await render(
      <ModalFooterLayout
        dangerAction={{
          label: 'Remove',
          icon: ICONS.starOutline,
          disabled: true,
          onPress: onDelete,
        }}
        stacked={false}
        borderTop={false}
        borderColor={darkColors.border}
        actions={<Text>Actions</Text>}
      />,
    );

    const danger = view.getByLabelText('Remove');
    expect(danger.props.accessibilityState).toEqual({ disabled: true });
    expect(view.getByText(ICONS.starOutline)).toBeTruthy();
    await user.press(danger);
    expect(onDelete).not.toHaveBeenCalled();
  });
});
