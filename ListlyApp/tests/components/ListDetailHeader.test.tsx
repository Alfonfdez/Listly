import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListDetailHeader from '../../src/components/ListDetailHeader';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { COPY_ACTIONS } from '../../src/constants/types';
import { en } from '../../src/i18n/en';
import type { ListWithCounts } from '../../src/database/types';

const LIST: ListWithCounts = {
  id: 1,
  name: 'Groceries',
  color: '#22D3EE',
  icon: 'cart-outline',
  kind: 'standard',
  collection_id: null,
  pinned: 0,
  completed: 2,
  total: 5,
  created_at: '2026-01-01',
  updated_at: '2026-01-01',
  position: 0,
};

const VALUE_PROGRESS = {
  percent: 13.956,
  percentText: '13.96',
  doneText: '3.20',
  totalText: '22.93',
};

function baseProps(overrides: Partial<Parameters<typeof ListDetailHeader>[0]> = {}) {
  return {
    list: LIST,
    done: 2,
    total: 5,
    pct: 40,
    countPercentText: '40,00',
    valueProgress: undefined,
    copiedAction: null,
    copiedToName: null,
    notice: undefined,
    keyboardOpen: false,
    locked: false,
    hasItems: true,
    onEdit: vi.fn(),
    onCopyNames: vi.fn(),
    onCopyNotes: vi.fn(),
    onLock: vi.fn(),
    onMore: vi.fn(),
    ...overrides,
  };
}

describe('ListDetailHeader', () => {
  beforeEach(() => resetStub());

  it('renders the list title/badge/progress and edit action', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ListDetailHeader {...props} />);

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByText('cart-outline')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('entity-icon-badge').props.style).backgroundColor).toBe(
      LIST.color,
    );
    expect(view.getByText(en.home_progress(2, 5))).toBeTruthy();
    expect(view.getByText('40,00 %')).toBeTruthy();

    await user.press(view.getByLabelText(en.list_edit_label));
    expect(props.onEdit).toHaveBeenCalledTimes(1);
  });

  it('shows copy, lock and more actions with callbacks when the keyboard is closed', async () => {
    const user = userEvent.setup();
    const props = baseProps({ keyboardOpen: false });
    const view = await render(<ListDetailHeader {...props} />);

    await user.press(view.getByLabelText(en.list_copy_names));
    await user.press(view.getByLabelText(en.list_copy_all));
    await user.press(view.getByLabelText(en.list_lock_action));
    await user.press(view.getByLabelText(en.list_more_actions));

    expect(props.onCopyNames).toHaveBeenCalledTimes(1);
    expect(props.onCopyNotes).toHaveBeenCalledTimes(1);
    expect(props.onLock).toHaveBeenCalledTimes(1);
    expect(props.onMore).toHaveBeenCalledTimes(1);
  });

  it('hides actions and feedback while the keyboard is open', async () => {
    const view = await render(
      <ListDetailHeader
        {...baseProps({ keyboardOpen: true, notice: 'Moved to Kitchen' })}
      />,
    );

    expect(view.getByText('Groceries')).toBeTruthy();
    expect(view.getByLabelText(en.list_edit_label)).toBeTruthy();
    expect(view.getByText(en.home_progress(2, 5))).toBeTruthy();
    expect(view.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(view.queryByLabelText(en.list_copy_all)).toBeNull();
    expect(view.queryByLabelText(en.list_lock_action)).toBeNull();
    expect(view.queryByLabelText(en.list_more_actions)).toBeNull();
    expect(view.queryByText('Moved to Kitchen')).toBeNull();
    expect(view.queryByTestId('header-actions-row')).toBeNull();
    expect(view.queryByTestId('header-feedback')).toBeNull();
  });

  it('forwards value progress numbers and notice feedback with precedence over copy state', async () => {
    const view = await render(
      <ListDetailHeader
        {...baseProps({
          valueProgress: VALUE_PROGRESS,
          copiedAction: COPY_ACTIONS.toList,
          copiedToName: 'Recipes',
          notice: 'Moved to Kitchen',
        })}
      />,
    );

    expect(view.getByText('3.20 / 22.93')).toBeTruthy();
    expect(view.getByText('13.96 %')).toBeTruthy();
    expect(
      view.getByLabelText(`${en.list_value_progress_label}: 3.20 / 22.93, 13.96 %`),
    ).toBeTruthy();
    expect(view.getByText('Moved to Kitchen')).toBeTruthy();
    expect(view.queryByText(en.list_copied_to('Recipes'))).toBeNull();
  });

  it('updates list, progress, locked state, copied feedback and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const second = baseProps({
      list: { ...LIST, name: 'Weekly', color: '#22C55E' },
      done: 3,
      total: 7,
      pct: 43,
      countPercentText: '43,00',
      valueProgress: VALUE_PROGRESS,
      copiedAction: COPY_ACTIONS.names,
      copiedToName: null,
      locked: true,
      hasItems: true,
      onEdit: vi.fn(),
      onCopyNames: vi.fn(),
      onCopyNotes: vi.fn(),
      onLock: vi.fn(),
      onMore: vi.fn(),
    });
    const view = await render(<ListDetailHeader {...first} />);

    await view.rerender(<ListDetailHeader {...second} />);
    expect(view.queryByText('Groceries')).toBeNull();
    expect(view.getByText('Weekly')).toBeTruthy();
    expect(flattenStyle(view.getByTestId('entity-icon-badge').props.style).backgroundColor).toBe(
      '#22C55E',
    );
    expect(view.getByText(en.home_progress(3, 7))).toBeTruthy();
    expect(view.queryByText(en.home_progress(2, 5))).toBeNull();
    expect(view.getByText('43,00 %')).toBeTruthy();
    expect(view.getByText('3.20 / 22.93')).toBeTruthy();
    expect(view.getByText(en.list_copied_names)).toBeTruthy();
    expect(view.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(view.queryByLabelText(en.list_copy_all)).toBeNull();

    await user.press(view.getByLabelText(en.list_edit_label));
    await user.press(view.getByLabelText(en.list_change_passphrase));
    await user.press(view.getByLabelText(en.list_more_actions));
    expect(first.onEdit).not.toHaveBeenCalled();
    expect(first.onLock).not.toHaveBeenCalled();
    expect(first.onMore).not.toHaveBeenCalled();
    expect(second.onEdit).toHaveBeenCalledTimes(1);
    expect(second.onLock).toHaveBeenCalledTimes(1);
    expect(second.onMore).toHaveBeenCalledTimes(1);

    await view.rerender(
      <ListDetailHeader
        {...second}
        locked={false}
        hasItems={false}
        copiedAction={null}
        notice={undefined}
      />,
    );
    expect(view.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(view.queryByLabelText(en.list_copy_all)).toBeNull();
    expect(view.getByLabelText(en.list_lock_action)).toBeTruthy();
  });
});
