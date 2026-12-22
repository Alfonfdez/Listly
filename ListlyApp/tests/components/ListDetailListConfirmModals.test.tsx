import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ListDetailListConfirmModals from '../../src/components/ListDetailListConfirmModals';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { ICONS } from '../../src/constants/icons';
import type { ListWithCounts } from '../../src/database/types';

interface ConfirmProps {
  visible: boolean;
  title: string;
  message?: string;
  icon?: string;
  iconTone?: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  confirmDisabled?: boolean;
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

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  collection_id: null,
  created_at: 'x',
  position: 0,
  pinned: 0,
  kind: 'standard',
  total: 5,
  completed: 2,
};

const TARGET: ListWithCounts = {
  ...LIST,
  id: 2,
  name: 'Recipes',
  total: 1,
};

function baseProps(overrides: Partial<Parameters<typeof ListDetailListConfirmModals>[0]> = {}) {
  return {
    list: LIST,
    mergeConfirm: {
      target: null,
      busy: false,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    },
    deleteConfirm: {
      visible: false,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    },
    ...overrides,
  };
}

describe('ListDetailListConfirmModals', () => {
  beforeEach(() => {
    resetStub();
    seen.confirms = [];
  });

  it('passes hidden state and undefined merge message when closed', async () => {
    await render(<ListDetailListConfirmModals {...baseProps()} />);

    expect(seen.confirms).toHaveLength(2);
    expect(seen.confirms[0]).toMatchObject({
      visible: false,
      title: en.list_merge_confirm_title,
      message: undefined,
      confirmDisabled: false,
    });
    expect(seen.confirms[1]).toMatchObject({
      visible: false,
      title: en.list_delete_confirm,
      message: en.list_delete_message,
    });
  });

  it('maps the merge confirmation target labels, icon, tone and callbacks', async () => {
    const mergeConfirm = {
      target: TARGET,
      busy: true,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    };
    const props = baseProps({ mergeConfirm });
    await render(<ListDetailListConfirmModals {...props} />);
    const merge = seen.confirms[0];

    expect(merge).toMatchObject({
      visible: true,
      title: en.list_merge_confirm_title,
      icon: ICONS.merge,
      iconTone: 'warning',
      message: en.list_merge_confirm_message(LIST.total, TARGET.name, LIST.name),
      cancelLabel: en.common_cancel,
      confirmLabel: en.list_merge_confirm,
      destructive: true,
      confirmDisabled: true,
    });
    merge.onCancel();
    merge.onConfirm();
    expect(mergeConfirm.onCancel).toHaveBeenCalledTimes(1);
    expect(mergeConfirm.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('updates merge message and disabled state when busy/target change', async () => {
    const mergeConfirm = {
      target: TARGET,
      busy: true,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    };
    const props = baseProps({ mergeConfirm });
    const view = await render(<ListDetailListConfirmModals {...props} />);
    expect(seen.confirms[0].confirmDisabled).toBe(true);

    const other = { ...TARGET, id: 3, name: 'Dinner' };
    await view.rerender(
      <ListDetailListConfirmModals
        {...props}
        mergeConfirm={{ ...mergeConfirm, target: other, busy: false }}
      />,
    );
    const merge = seen.confirms[seen.confirms.length - 2];
    expect(merge.confirmDisabled).toBe(false);
    expect(merge.message).toBe(en.list_merge_confirm_message(LIST.total, other.name, LIST.name));
  });

  it('maps the delete confirmation labels and callbacks', async () => {
    const deleteConfirm = {
      visible: true,
      onCancel: vi.fn(),
      onConfirm: vi.fn(),
    };
    const props = baseProps({ deleteConfirm });
    await render(<ListDetailListConfirmModals {...props} />);
    const stale = seen.confirms.length;
    const del = seen.confirms[stale - 1];

    expect(del).toMatchObject({
      visible: true,
      title: en.list_delete_confirm,
      message: en.list_delete_message,
      cancelLabel: en.common_cancel,
      confirmLabel: en.list_delete_label,
      destructive: true,
    });
    del.onCancel();
    del.onConfirm();
    expect(deleteConfirm.onCancel).toHaveBeenCalledTimes(1);
    expect(deleteConfirm.onConfirm).toHaveBeenCalledTimes(1);
  });

  it('hides merge and shows delete across rerender updates', async () => {
    const props = baseProps({
      mergeConfirm: {
        target: TARGET,
        busy: false,
        onCancel: vi.fn(),
        onConfirm: vi.fn(),
      },
    });
    const view = await render(<ListDetailListConfirmModals {...props} />);
    expect(seen.confirms[0].visible).toBe(true);

    await view.rerender(
      <ListDetailListConfirmModals
        {...props}
        mergeConfirm={{ ...props.mergeConfirm, target: null }}
        deleteConfirm={{ ...props.deleteConfirm, visible: true }}
      />,
    );
    const latest = seen.confirms.slice(-2);
    expect(latest[0]).toMatchObject({ visible: false, message: undefined });
    expect(latest[1].visible).toBe(true);
  });
});
