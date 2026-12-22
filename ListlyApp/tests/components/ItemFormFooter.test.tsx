import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ItemFormFooter from '../../src/components/ItemFormFooter';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

type Props = Parameters<typeof ItemFormFooter>[0];

function baseProps(overrides: Partial<Props> = {}): Props {
  return {
    allowDelete: false,
    confirmDelete: false,
    canSave: true,
    onOpenDeleteConfirm: vi.fn(),
    onCloseDeleteConfirm: vi.fn(),
    onDelete: vi.fn(),
    onCancel: vi.fn(),
    onSubmit: vi.fn(),
    ...overrides,
  };
}

describe('ItemFormFooter', () => {
  beforeEach(() => resetStub());

  it('renders cancel and save in normal mode and hides delete without allowDelete', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemFormFooter {...props} />);

    expect(view.queryByLabelText(en.item_delete)).toBeNull();
    await user.press(view.getByLabelText(en.common_cancel));
    await user.press(view.getByLabelText(en.item_save));

    expect(props.onCancel).toHaveBeenCalledTimes(1);
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('opens delete confirmation from the danger action when allowDelete is true', async () => {
    const user = userEvent.setup();
    const props = baseProps({ allowDelete: true });
    const view = await render(<ItemFormFooter {...props} />);

    await user.press(view.getByLabelText(en.item_delete));
    expect(props.onOpenDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText(en.item_save)).toBeTruthy();
  });

  it('disables save when canSave is false', async () => {
    const user = userEvent.setup();
    const props = baseProps({ canSave: false });
    const view = await render(<ItemFormFooter {...props} />);
    const save = view.getByLabelText(en.item_save);

    expect(save.props.accessibilityState).toMatchObject({ disabled: true });
    await user.press(save);
    expect(props.onSubmit).not.toHaveBeenCalled();
  });

  it('renders the destructive confirmation and routes confirm/cancel callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps({ allowDelete: true, confirmDelete: true });
    const view = await render(<ItemFormFooter {...props} />);

    expect(view.getByText(en.item_confirm_delete)).toBeTruthy();
    await user.press(view.getByLabelText(en.common_cancel));
    await user.press(view.getByLabelText(en.item_delete));

    expect(props.onCloseDeleteConfirm).toHaveBeenCalledTimes(1);
    expect(props.onDelete).toHaveBeenCalledTimes(1);
    expect(props.onCancel).not.toHaveBeenCalled();
    expect(props.onSubmit).not.toHaveBeenCalled();
    expect(props.onOpenDeleteConfirm).not.toHaveBeenCalled();
  });

  it('hides the normal save label in confirmation mode', async () => {
    const view = await render(
      <ItemFormFooter {...baseProps({ allowDelete: true, confirmDelete: true, canSave: true })} />,
    );
    expect(view.queryByLabelText(en.item_save)).toBeNull();
  });
});
