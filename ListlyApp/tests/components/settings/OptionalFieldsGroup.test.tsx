import { beforeEach, describe, expect, it } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import OptionalFieldsGroup, {
  type OptionalFieldFlagKeys,
} from '../../../src/components/settings/OptionalFieldsGroup';
import { getConfigStub, resetStub, setConfig } from '../../helpers/configStub';
import { en } from '../../../src/i18n/en';

const STANDARD_KEYS: OptionalFieldFlagKeys = {
  showNotes: 'showNotes',
  showPhotos: 'showPhotos',
  editShowNotes: 'editShowNotes',
  editShowPhotos: 'editShowPhotos',
};

const NUMERIC_KEYS: OptionalFieldFlagKeys = {
  showNotes: 'showNotesNumeric',
  showPhotos: 'showPhotosNumeric',
  editShowNotes: 'editShowNotesNumeric',
  editShowPhotos: 'editShowPhotosNumeric',
};

function baseProps(overrides: Partial<Parameters<typeof OptionalFieldsGroup>[0]> = {}) {
  return {
    displayTitle: en.settings_item_display,
    editTitle: en.settings_edit_item,
    keys: STANDARD_KEYS,
    ...overrides,
  };
}

describe('OptionalFieldsGroup', () => {
  beforeEach(() => resetStub());

  it('renders display and edit cards with shared labels and checkboxes', async () => {
    const view = await render(<OptionalFieldsGroup {...baseProps()} />);

    expect(view.getByText(en.settings_item_display)).toBeTruthy();
    expect(view.getByText(en.settings_edit_item)).toBeTruthy();
    expect(view.getAllByText(en.settings_optional_fields)).toHaveLength(2);
    expect(view.getAllByLabelText(en.settings_notes)).toHaveLength(2);
    expect(view.getAllByLabelText(en.settings_photos)).toHaveLength(2);
    expect(view.getAllByRole('checkbox')).toHaveLength(4);
  });

  it('toggles the standard display flags', async () => {
    const user = userEvent.setup();
    const view = await render(<OptionalFieldsGroup {...baseProps()} />);
    const updateConfig = getConfigStub().updateConfig;

    await user.press(view.getAllByLabelText(en.settings_notes)[0]!);
    expect(updateConfig).toHaveBeenCalledWith({ showNotes: false });

    await user.press(view.getAllByLabelText(en.settings_photos)[0]!);
    expect(updateConfig).toHaveBeenCalledWith({ showPhotos: false });
  });

  it('toggles the standard edit flags', async () => {
    const user = userEvent.setup();
    const view = await render(<OptionalFieldsGroup {...baseProps()} />);
    const updateConfig = getConfigStub().updateConfig;

    await user.press(view.getAllByLabelText(en.settings_notes)[1]!);
    expect(updateConfig).toHaveBeenCalledWith({ editShowNotes: false });

    await user.press(view.getAllByLabelText(en.settings_photos)[1]!);
    expect(updateConfig).toHaveBeenCalledWith({ editShowPhotos: false });
  });

  it('reflects configured values and uses the provided numeric keys', async () => {
    const user = userEvent.setup();
    setConfig({ showNotesNumeric: false, editShowPhotosNumeric: false });
    const view = await render(<OptionalFieldsGroup {...baseProps({ keys: NUMERIC_KEYS })} />);
    const notes = view.getAllByLabelText(en.settings_notes);
    const photos = view.getAllByLabelText(en.settings_photos);
    const updateConfig = getConfigStub().updateConfig;

    expect(notes[0]!.props.accessibilityState).toEqual({ checked: false });
    expect(photos[0]!.props.accessibilityState).toEqual({ checked: true });
    expect(notes[1]!.props.accessibilityState).toEqual({ checked: true });
    expect(photos[1]!.props.accessibilityState).toEqual({ checked: false });

    await user.press(notes[0]!);
    expect(updateConfig).toHaveBeenLastCalledWith({ showNotesNumeric: true });
    await user.press(photos[0]!);
    expect(updateConfig).toHaveBeenLastCalledWith({ showPhotosNumeric: false });
    await user.press(notes[1]!);
    expect(updateConfig).toHaveBeenLastCalledWith({ editShowNotesNumeric: false });
    await user.press(photos[1]!);
    expect(updateConfig).toHaveBeenLastCalledWith({ editShowPhotosNumeric: true });
  });

  it('updates titles and keys on rerender', async () => {
    const user = userEvent.setup();
    const view = await render(<OptionalFieldsGroup {...baseProps()} />);
    const updateConfig = getConfigStub().updateConfig;
    updateConfig.mockClear();

    await view.rerender(
      <OptionalFieldsGroup
        {...baseProps({
          displayTitle: 'Numeric display',
          editTitle: 'Numeric edit',
          keys: NUMERIC_KEYS,
        })}
      />,
    );

    expect(view.getByText('Numeric display')).toBeTruthy();
    expect(view.getByText('Numeric edit')).toBeTruthy();
    expect(view.queryByText(en.settings_item_display)).toBeNull();
    await user.press(view.getAllByLabelText(en.settings_notes)[0]!);
    expect(updateConfig).toHaveBeenCalledTimes(1);
    expect(updateConfig).toHaveBeenCalledWith({ showNotesNumeric: false });
  });
});
