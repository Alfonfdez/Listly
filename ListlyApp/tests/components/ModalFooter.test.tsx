import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import ModalFooter from '../../src/components/ModalFooter';
import { darkColors } from '../../src/constants/themes';

describe('ModalFooter', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
  });

  it('renders a single neutral close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const view = await render(<ModalFooter closeLabel="Cancel" onClose={onClose} />);

    await user.press(view.getByLabelText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });

  it('pins an icon-only outlined destructive action to the left of cancel and confirm', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const view = await render(
      <ModalFooter
        dangerAction={{ label: 'Delete item', onPress: onDelete }}
        cancelLabel="Cancel"
        onCancel={() => undefined}
        confirmLabel="Save"
        onConfirm={() => undefined}
      />,
    );

    const button = view.getByLabelText('Delete item');
    expect(view.queryByText('Delete item')).toBeNull();
    expect(view.getByText('trash-outline')).toBeTruthy();
    expect(flattenStyle(button.props.style).borderColor).toBe(darkColors.red);
    expect(flattenStyle(button.props.style).width).toBe(46);
    expect(flattenStyle(button.props.style).flex).toBeUndefined();

    const actions = view.getByTestId('modal-footer-actions');
    expect(flattenStyle(actions.props.style).flex).toBe(1);
    expect(within(actions).getByLabelText('Cancel')).toBeTruthy();
    expect(within(actions).getByLabelText('Save')).toBeTruthy();
    expect(within(actions).queryByLabelText('Delete item')).toBeNull();

    await user.press(button);
    expect(onDelete).toHaveBeenCalled();
  });

  it('keeps the destructive confirmation as a right-aligned pair', async () => {
    const view = await render(
      <ModalFooter
        cancelLabel="Cancel"
        onCancel={() => undefined}
        confirmLabel="Delete"
        onConfirm={() => undefined}
        destructive
      />,
    );

    expect(view.queryByTestId('modal-footer-actions')).toBeNull();
    expect(flattenStyle(view.getByLabelText('Cancel').props.style).flex).toBe(1);
    expect(flattenStyle(view.getByLabelText('Delete').props.style).flex).toBe(1);
  });

  it('stacks full-width buttons at very large effective scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await render(
      <ModalFooter
        cancelLabel="Cancelar"
        onCancel={() => undefined}
        confirmLabel="Seleccionar"
        onConfirm={() => undefined}
      />,
    );
    try {
      for (const label of ['Cancelar', 'Seleccionar']) {
        const style = flattenStyle(view.getByLabelText(label).props.style);
        expect(style.flex).toBe(0);
        expect(style.alignSelf).toBe('stretch');
      }
      const row = view.getByLabelText('Cancelar').parent;
      expect(flattenStyle(row?.props.style).flexDirection).toBe('column');
    } finally {
      view.unmount();
      resetFontScale();
      resetStub();
    }
  });

  it('stacks the danger trigger and action group at very large effective scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await render(
      <ModalFooter
        dangerAction={{ label: 'Delete item', onPress: () => undefined }}
        cancelLabel="Cancelar"
        onCancel={() => undefined}
        confirmLabel="Guardar"
        onConfirm={() => undefined}
      />,
    );
    try {
      const row = view.getByLabelText('Cancelar').parent?.parent;
      expect(flattenStyle(row?.props.style).flexDirection).toBe('column');
      expect(flattenStyle(view.getByLabelText('Delete item').props.style).width).toBe('100%');
      const actions = view.getByTestId('modal-footer-actions');
      expect(flattenStyle(actions.props.style).flexDirection).toBe('column');
      expect(flattenStyle(actions.props.style).flex).toBe(0);
    } finally {
      view.unmount();
      resetFontScale();
      resetStub();
    }
  });
});
