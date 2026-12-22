import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ListDetailItemConfirmModals from '../../src/components/ListDetailItemConfirmModals';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

interface ConfirmProps {
  visible: boolean;
  title: string;
  message?: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const seen = vi.hoisted(() => ({ confirms: [] as ConfirmProps[] }));

vi.mock('../../src/components/ConfirmModal', () => ({
  default: (props: ConfirmProps) => {
    seen.confirms.push(props);
    return null;
  },
}));

function baseProps(overrides: Partial<Parameters<typeof ListDetailItemConfirmModals>[0]> = {}) {
  return {
    selection: {
      visible: false,
      count: 0,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    },
    clearCompleted: {
      visible: false,
      done: 0,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    },
    ...overrides,
  };
}

describe('ListDetailItemConfirmModals', () => {
  beforeEach(() => {
    resetStub();
    seen.confirms = [];
  });

  it('passes hidden states with zero-count labels when both dialogs are closed', async () => {
    await render(<ListDetailItemConfirmModals {...baseProps()} />);

    expect(seen.confirms).toHaveLength(2);
    expect(seen.confirms[0]).toMatchObject({
      visible: false,
      title: en.select_delete_items_confirm(0),
      message: en.select_delete_items_message,
    });
    expect(seen.confirms[1]).toMatchObject({
      visible: false,
      title: en.item_clear_completed_confirm(0),
      message: en.item_clear_completed_message,
    });
  });

  it('maps the selection delete confirmation labels/count and destructive flag', async () => {
    const props = baseProps({
      selection: { ...baseProps().selection, visible: true, count: 3 },
    });
    await render(<ListDetailItemConfirmModals {...props} />);
    const selection = seen.confirms[0];

    expect(selection).toMatchObject({
      visible: true,
      title: en.select_delete_items_confirm(3),
      message: en.select_delete_items_message,
      cancelLabel: en.common_cancel,
      confirmLabel: en.select_delete,
      destructive: true,
    });
  });

  it('maps the clear-completed confirmation labels/done count and destructive flag', async () => {
    const props = baseProps({
      clearCompleted: { ...baseProps().clearCompleted, visible: true, done: 4 },
    });
    await render(<ListDetailItemConfirmModals {...props} />);
    const clear = seen.confirms[1];

    expect(clear).toMatchObject({
      visible: true,
      title: en.item_clear_completed_confirm(4),
      message: en.item_clear_completed_message,
      cancelLabel: en.common_cancel,
      confirmLabel: en.item_delete,
      destructive: true,
    });
  });

  it('forwards cancel and confirm callbacks for both confirmations', async () => {
    const props = baseProps({
      selection: {
        visible: true,
        count: 1,
        onCancel: vi.fn(),
        onConfirm: vi.fn(),
      },
      clearCompleted: {
        visible: true,
        done: 2,
        onCancel: vi.fn(),
        onConfirm: vi.fn(),
      },
    });
    await render(<ListDetailItemConfirmModals {...props} />);
    seen.confirms[0].onCancel();
    seen.confirms[0].onConfirm();
    seen.confirms[1].onCancel();
    seen.confirms[1].onConfirm();

    expect(props.selection.onCancel).toHaveBeenCalledTimes(1);
    expect(props.selection.onConfirm).toHaveBeenCalledTimes(1);
    expect(props.clearCompleted.onCancel).toHaveBeenCalledTimes(1);
    expect(props.clearCompleted.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('updates counts, visibility and callbacks on rerender', async () => {
    const props = baseProps();
    const view = await render(<ListDetailItemConfirmModals {...props} />);

    const nextSelectionCancel = vi.fn();
    await view.rerender(
      <ListDetailItemConfirmModals
        selection={{
          visible: true,
          count: 2,
          onCancel: nextSelectionCancel,
          onConfirm: vi.fn(),
        }}
        clearCompleted={{
          visible: true,
          done: 1,
          onCancel: vi.fn(),
          onConfirm: vi.fn(),
        }}
      />,
    );
    const latest = seen.confirms.slice(-2);
    expect(latest[0]).toMatchObject({
      visible: true,
      title: en.select_delete_items_confirm(2),
    });
    expect(latest[1]).toMatchObject({
      visible: true,
      title: en.item_clear_completed_confirm(1),
    });
    latest[0].onCancel();
    expect(nextSelectionCancel).toHaveBeenCalledTimes(1);
  });
});
