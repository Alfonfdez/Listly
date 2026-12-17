import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import OptionalFieldsCard from '../../../src/components/settings/OptionalFieldsCard';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import { ICONS } from '../../../src/constants/icons';
import { SECTION_SUBTITLE_FONT_SIZE, SECTION_TITLE_FONT_SIZE } from '../../../src/components/textStyles';

function baseProps(overrides: Partial<Parameters<typeof OptionalFieldsCard>[0]> = {}) {
  return {
    title: 'Item display',
    subtitle: 'Optional fields',
    notes: { label: 'Notes', checked: true, onToggle: vi.fn() },
    photos: { label: 'Photos', checked: true, onToggle: vi.fn() },
    ...overrides,
  };
}

describe('OptionalFieldsCard', () => {
  beforeEach(() => resetStub());

  it('renders title/subtitle with card surface and section text colors/sizes', async () => {
    const view = await render(<OptionalFieldsCard {...baseProps()} />);
    const title = view.getByText('Item display');
    const subtitle = view.getByText('Optional fields');

    expect(flattenStyle(title.props.style).color).toBe(darkColors.text);
    expect(flattenStyle(title.props.style).fontSize).toBeGreaterThanOrEqual(SECTION_TITLE_FONT_SIZE);
    expect(flattenStyle(subtitle.props.style).color).toBe(darkColors.textSecondary);
    expect(flattenStyle(subtitle.props.style).fontSize).toBeGreaterThanOrEqual(SECTION_SUBTITLE_FONT_SIZE);
    expect(flattenStyle(title.parent?.props.style).backgroundColor).toBe(darkColors.surface);
  });

  it('renders a checked Notes row and forwards its toggle', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<OptionalFieldsCard {...props} />);
    const notes = view.getByLabelText('Notes');

    expect(notes.props.accessibilityState).toEqual({ checked: true });
    expect(within(notes).getByText(ICONS.checkboxFilled)).toBeTruthy();
    await user.press(notes);
    expect(props.notes.onToggle).toHaveBeenCalledTimes(1);
  });

  it('renders a checked Photos row and forwards its toggle', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<OptionalFieldsCard {...props} />);
    const photos = view.getByLabelText('Photos');

    expect(photos.props.accessibilityState).toEqual({ checked: true });
    await user.press(photos);
    expect(props.photos.onToggle).toHaveBeenCalledTimes(1);
  });

  it('reflects unchecked Notes and Photos rows', async () => {
    const props = baseProps({
      notes: { label: 'Notes', checked: false, onToggle: vi.fn() },
      photos: { label: 'Photos', checked: false, onToggle: vi.fn() },
    });
    const view = await render(<OptionalFieldsCard {...props} />);
    const notes = view.getByLabelText('Notes');
    const photos = view.getByLabelText('Photos');

    expect(notes.props.accessibilityState).toEqual({ checked: false });
    expect(photos.props.accessibilityState).toEqual({ checked: false });
    expect(within(notes).getByText(ICONS.squareOutline)).toBeTruthy();
    expect(within(photos).getByText(ICONS.squareOutline)).toBeTruthy();
  });

  it('renders both checkbox rows inside the shared card style', async () => {
    const view = await render(<OptionalFieldsCard {...baseProps()} />);
    const title = view.getByText('Item display');
    const cardStyle = flattenStyle(title.parent?.props.style);

    expect(view.getByLabelText('Notes')).toBeTruthy();
    expect(view.getByLabelText('Photos')).toBeTruthy();
    expect(cardStyle.borderRadius).toBeGreaterThan(0);
    expect(cardStyle.padding).toBeGreaterThan(0);
  });
});
