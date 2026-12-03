import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub } from '../helpers/configStub';
import ModalFooter from '../../src/components/ModalFooter';
import { darkColors } from '../../src/constants/themes';

describe('ModalFooter', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a single neutral close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const view = await render(<ModalFooter closeLabel="Cancel" onClose={onClose} />);

    await user.press(view.getByLabelText('Cancel'));
    expect(onClose).toHaveBeenCalled();
  });

  it('renders a left destructive tertiary action beside cancel and confirm', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const view = await render(
      <ModalFooter
        tertiary={{ label: 'Delete item', onPress: onDelete, destructive: true }}
        cancelLabel="Cancel"
        onCancel={() => undefined}
        confirmLabel="Save"
        onConfirm={() => undefined}
      />,
    );

    expect(flattenStyle(view.getByText('Delete item').props.style).color).toBe(darkColors.red);
    await user.press(view.getByLabelText('Delete item'));
    expect(onDelete).toHaveBeenCalled();
    expect(view.getByLabelText('Cancel')).toBeTruthy();
    expect(view.getByLabelText('Save')).toBeTruthy();
  });
});
