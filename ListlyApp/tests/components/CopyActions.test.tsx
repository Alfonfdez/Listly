import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import { CopyActions, type CopyActionsProps } from '../../src/components/CopyActions';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { COPY_ACTIONS } from '../../src/constants/types';
import { ICONS } from '../../src/constants/icons';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<CopyActionsProps> = {}): CopyActionsProps {
  return {
    locked: false,
    hasItems: true,
    copiedAction: null,
    onCopyNames: vi.fn(),
    onCopyNotes: vi.fn(),
    onLock: vi.fn(),
    ...overrides,
  };
}

describe('CopyActions', () => {
  beforeEach(() => resetStub());

  it('renders copy and lock buttons with callbacks and no more button by default', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<CopyActions {...props} />);

    await user.press(view.getByLabelText(en.list_copy_names));
    await user.press(view.getByLabelText(en.list_copy_all));
    await user.press(view.getByLabelText(en.list_lock_action));

    expect(props.onCopyNames).toHaveBeenCalledTimes(1);
    expect(props.onCopyNotes).toHaveBeenCalledTimes(1);
    expect(props.onLock).toHaveBeenCalledTimes(1);
    expect(view.queryByLabelText(en.list_more_actions)).toBeNull();
  });

  it('hides copy buttons when locked or empty while keeping lock and passphrase controls', async () => {
    const user = userEvent.setup();
    const lockedProps = baseProps({ locked: true });
    const locked = await render(<CopyActions {...lockedProps} />);
    expect(locked.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(locked.queryByLabelText(en.list_copy_all)).toBeNull();
    const changeButton = locked.getByLabelText(en.list_change_passphrase);
    expect(within(changeButton).getByText(ICONS.key)).toBeTruthy();
    await user.press(changeButton);
    expect(lockedProps.onLock).toHaveBeenCalledTimes(1);

    const empty = await render(<CopyActions {...baseProps({ hasItems: false })} />);
    expect(empty.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(empty.queryByLabelText(en.list_copy_all)).toBeNull();
    const lockButton = empty.getByLabelText(en.list_lock_action);
    expect(within(lockButton).getByText(ICONS.lock)).toBeTruthy();
  });

  it('marks the copied action with the copied icon and green color', async () => {
    const names = await render(
      <CopyActions {...baseProps({ copiedAction: COPY_ACTIONS.names })} />,
    );
    const namesButton = names.getByLabelText(en.list_copy_names);
    const namesIcon = within(namesButton).getByText(ICONS.copied);
    const notesButton = names.getByLabelText(en.list_copy_all);
    const notesIcon = within(notesButton).getByText(ICONS.copyNotes);
    expect(namesIcon.props.color).toBe(darkColors.green);
    expect(notesIcon.props.color).toBe(darkColors.text);

    const all = await render(
      <CopyActions {...baseProps({ copiedAction: COPY_ACTIONS.all })} />,
    );
    const allNamesIcon = within(all.getByLabelText(en.list_copy_names)).getByText(ICONS.copyNames);
    const allNotesIcon = within(all.getByLabelText(en.list_copy_all)).getByText(ICONS.copied);
    expect(allNamesIcon.props.color).toBe(darkColors.text);
    expect(allNotesIcon.props.color).toBe(darkColors.green);
  });

  it('renders the optional more button and applies the right-aligned group layout', async () => {
    const user = userEvent.setup();
    const onMore = vi.fn();
    const view = await render(<CopyActions {...baseProps({ onMore })} />);
    const moreButton = view.getByLabelText(en.list_more_actions);
    expect(within(moreButton).getByText(ICONS.more)).toBeTruthy();
    await user.press(moreButton);
    expect(onMore).toHaveBeenCalledTimes(1);

    const group = flattenStyle(view.getByLabelText(en.list_lock_action).parent?.props.style);
    expect(group.flexDirection).toBe('row');
    expect(group.alignItems).toBe('center');
    expect(group.justifyContent).toBe('flex-end');
    expect(group.flexShrink).toBe(1);
    expect(group.gap).toBe(8);
  });

  it('updates visibility, labels, copied state and callbacks on rerender', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<CopyActions {...props} />);
    expect(view.getByLabelText(en.list_copy_names)).toBeTruthy();

    const newCallbacks = {
      onCopyNames: vi.fn(),
      onCopyNotes: vi.fn(),
      onLock: vi.fn(),
      onMore: vi.fn(),
    };
    await view.rerender(
      <CopyActions
        {...props}
        {...newCallbacks}
        locked
        copiedAction={COPY_ACTIONS.all}
      />,
    );
    expect(view.queryByLabelText(en.list_copy_names)).toBeNull();
    expect(view.queryByLabelText(en.list_copy_all)).toBeNull();
    const changeButton = view.getByLabelText(en.list_change_passphrase);
    expect(within(changeButton).getByText(ICONS.key)).toBeTruthy();
    await user.press(changeButton);
    expect(newCallbacks.onLock).toHaveBeenCalledTimes(1);
    await user.press(view.getByLabelText(en.list_more_actions));
    expect(newCallbacks.onMore).toHaveBeenCalledTimes(1);

    await view.rerender(
      <CopyActions
        {...props}
        {...newCallbacks}
        locked={false}
        copiedAction={COPY_ACTIONS.names}
        onMore={undefined}
      />,
    );
    const namesButton = view.getByLabelText(en.list_copy_names);
    expect(within(namesButton).getByText(ICONS.copied).props.color).toBe(darkColors.green);
    await user.press(namesButton);
    expect(newCallbacks.onCopyNames).toHaveBeenCalledTimes(1);
    expect(view.queryByLabelText(en.list_more_actions)).toBeNull();
  });
});
