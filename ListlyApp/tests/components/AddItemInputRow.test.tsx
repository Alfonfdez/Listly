import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import AddItemInputRow from '../../src/components/AddItemInputRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

type Props = Parameters<typeof AddItemInputRow>[0];

function baseProps(overrides: Partial<Props> = {}): Props {
  return {
    draft: {
      name: '',
      onNameChange: vi.fn(),
      error: null,
    },
    nameAtMax: false,
    adding: false,
    controlHeight: 48,
    canAddDetails: true,
    noteExpanded: false,
    onToggleNoteExpanded: vi.fn(),
    onSubmit: vi.fn(),
    ...overrides,
  };
}

describe('AddItemInputRow', () => {
  beforeEach(() => resetStub());

  it('renders the name field and forwards text changes and submit editing', async () => {
    const props = baseProps();
    const view = await render(<AddItemInputRow {...props} />);
    const input = view.getByLabelText(en.item_add_placeholder);

    expect(input.props.value).toBe('');
    expect(input.props.accessibilityHint).toBeUndefined();

    input.props.onChangeText('Milk');
    expect(props.draft.onNameChange).toHaveBeenCalledWith('Milk');

    input.props.onSubmitEditing();
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('submits from the Add button and disables it while adding', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<AddItemInputRow {...props} />);

    await user.press(view.getByLabelText(en.item_add));
    expect(props.onSubmit).toHaveBeenCalledTimes(1);

    await view.rerender(<AddItemInputRow {...props} adding />);
    const button = view.getByLabelText(en.item_add);
    expect(button.props.accessibilityState).toEqual({ disabled: true });

    await user.press(button);
    expect(props.onSubmit).toHaveBeenCalledTimes(1);
  });

  it('hides the note toggle when details are unavailable', async () => {
    const view = await render(<AddItemInputRow {...baseProps({ canAddDetails: false })} />);
    expect(view.queryByLabelText(en.item_add_note_toggle)).toBeNull();
  });

  it('toggles note expansion and rotates the chevron when open', async () => {
    const user = userEvent.setup();
    const props = baseProps({ noteExpanded: true });
    const view = await render(<AddItemInputRow {...props} />);
    const toggle = view.getByLabelText(en.item_add_note_toggle);

    const chevron = within(toggle).getByText(ICONS.chevronDown);
    expect(flattenStyle(chevron.props.style).transform).toEqual([{ rotate: '180deg' }]);

    await user.press(toggle);
    expect(props.onToggleNoteExpanded).toHaveBeenCalledTimes(1);
  });

  it('shows the max-length hint and error border when the draft is invalid', async () => {
    const props = baseProps({
      nameAtMax: true,
      draft: { name: 'Milk', onNameChange: vi.fn(), error: 'item_name_required' },
    });
    const view = await render(<AddItemInputRow {...props} />);
    const input = view.getByLabelText(en.item_add_placeholder);

    expect(input.props.accessibilityHint).toBe(en.item_max_length_reached);
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.red);
  });
});
