import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import EntityPickerOptionList from '../../src/components/EntityPickerOptionList';
import type { EntityOption } from '../../src/components/EntityPickerOptionRow';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

const OPTIONS: EntityOption[] = [
  { id: 1, name: 'Kitchen', icon: 'folder-outline', color: '#A855F7' },
  { id: 2, name: 'Garden', icon: 'leaf-outline', color: '#22C55E' },
  { id: 3, name: 'Work', icon: 'briefcase-outline', color: '#F97316' },
];

function baseProps(overrides: Partial<Parameters<typeof EntityPickerOptionList>[0]> = {}) {
  return {
    options: OPTIONS,
    selecting: true,
    selectedId: 1,
    hideEmpty: false,
    onPick: vi.fn(),
    ...overrides,
  };
}

describe('EntityPickerOptionList', () => {
  beforeEach(() => resetStub());

  it('renders a row per option and forwards the picked id', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityPickerOptionList {...props} />);

    expect(view.getByText('Kitchen')).toBeTruthy();
    expect(view.getByText('Garden')).toBeTruthy();
    expect(view.getByText('Work')).toBeTruthy();

    await user.press(view.getByLabelText('Garden'));
    expect(props.onPick).toHaveBeenCalledTimes(1);
    expect(props.onPick).toHaveBeenCalledWith(2);
  });

  it('marks only the selected row in selecting mode and leaves rows unselected in navigation mode', async () => {
    const view = await render(
      <EntityPickerOptionList {...baseProps({ selecting: true, selectedId: 2 })} />,
    );
    const kitchen = view.getByLabelText('Kitchen');
    const garden = view.getByLabelText('Garden');
    expect(kitchen.props.accessibilityState).toEqual({ selected: false });
    expect(garden.props.accessibilityState).toEqual({ selected: true });
    expect(within(garden).getByText(ICONS.checkmark)).toBeTruthy();

    await view.rerender(<EntityPickerOptionList {...baseProps({ selecting: false })} />);
    const navigating = view.getByLabelText('Garden');
    expect(navigating.props.accessibilityState).toEqual({ selected: false });
    expect(within(navigating).getByText(ICONS.chevronForward)).toBeTruthy();
    expect(within(view.getByLabelText('Kitchen')).queryByText(ICONS.checkmark)).toBeNull();
  });

  it('excludes the current id and shows the default empty message when nothing remains', async () => {
    const excluded = await render(
      <EntityPickerOptionList {...baseProps({ excludeId: 1 })} />,
    );
    expect(excluded.queryByLabelText('Kitchen')).toBeNull();
    expect(excluded.getByText('Garden')).toBeTruthy();
    expect(excluded.getByText('Work')).toBeTruthy();

    const empty = await render(
      <EntityPickerOptionList {...baseProps({ excludeId: 1, options: [OPTIONS[0]] })} />,
    );
    expect(empty.getByText(en.list_picker_empty)).toBeTruthy();
  });

  it('uses a custom empty label and suppresses the empty message when hidden', async () => {
    const custom = await render(
      <EntityPickerOptionList
        {...baseProps({ options: [], emptyLabel: 'Nothing to move' })}
      />,
    );
    expect(custom.getByText('Nothing to move')).toBeTruthy();
    expect(custom.queryByText(en.list_picker_empty)).toBeNull();

    const hidden = await render(
      <EntityPickerOptionList
        {...baseProps({ options: [], hideEmpty: true, emptyLabel: 'Nothing to move' })}
      />,
    );
    expect(hidden.queryByText('Nothing to move')).toBeNull();
    expect(hidden.queryByText(en.list_picker_empty)).toBeNull();
  });

  it('updates options, selection, exclusion and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstPick = vi.fn();
    const secondPick = vi.fn();
    const view = await render(
      <EntityPickerOptionList
        {...baseProps({
          options: [OPTIONS[0]],
          selectedId: 1,
          onPick: firstPick,
        })}
      />,
    );

    await view.rerender(
      <EntityPickerOptionList
        {...baseProps({
          options: OPTIONS,
          selectedId: 3,
          excludeId: 1,
          onPick: secondPick,
        })}
      />,
    );
    expect(view.queryByLabelText('Kitchen')).toBeNull();
    expect(view.getByLabelText('Garden')).toBeTruthy();
    const work = view.getByLabelText('Work');
    expect(work.props.accessibilityState).toEqual({ selected: true });
    await user.press(work);
    expect(firstPick).not.toHaveBeenCalled();
    expect(secondPick).toHaveBeenCalledTimes(1);
    expect(secondPick).toHaveBeenCalledWith(3);

    await view.rerender(
      <EntityPickerOptionList
        {...baseProps({
          options: [],
          selecting: false,
          emptyLabel: 'Updated empty',
          onPick: secondPick,
        })}
      />,
    );
    expect(view.queryByLabelText('Work')).toBeNull();
    expect(view.getByText('Updated empty')).toBeTruthy();
  });
});
