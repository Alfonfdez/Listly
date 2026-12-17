import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import EntityAppearanceFields from '../../src/components/EntityAppearanceFields';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { QUICK_COLORS, QUICK_COLOR_LABELS } from '../../src/constants/listColors';
import { LIST_ICONS } from '../../src/constants/listIcons';

interface PickerProps {
  visible: boolean;
  selectedColor: string | null;
  onSelect: (color: string) => void;
  onClose: () => void;
}

const pickerProps = vi.hoisted(() => ({ last: null as PickerProps | null }));

vi.mock('../../src/components/ColorPickerModal', () => ({
  default: (props: PickerProps) => {
    pickerProps.last = props;
    return null;
  },
}));

function colorLabel(color: string): string {
  const key = QUICK_COLOR_LABELS[color];
  const value = key ? en[key] : undefined;
  return typeof value === 'string' ? value : color;
}

function baseProps(overrides: Partial<Parameters<typeof EntityAppearanceFields>[0]> = {}) {
  return {
    iconLabel: 'Icon',
    colorLabel: 'Color',
    icon: LIST_ICONS[0],
    iconColor: '#22D3EE',
    selectedColor: QUICK_COLORS[0],
    customColor: null as string | null,
    pickerVisible: false,
    onIconSelect: vi.fn(),
    onColorSelect: vi.fn(),
    onOpenPicker: vi.fn(),
    onClosePicker: vi.fn(),
    ...overrides,
  };
}

describe('EntityAppearanceFields', () => {
  beforeEach(() => {
    resetStub();
    pickerProps.last = null;
  });

  it('renders icon options and forwards icon selection', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityAppearanceFields {...props} />);

    expect(view.getByText('Icon')).toBeTruthy();
    expect(view.getByLabelText(LIST_ICONS[0]).props.accessibilityState).toEqual({ selected: true });

    const next = LIST_ICONS[1];
    await user.press(view.getByLabelText(next));
    expect(props.onIconSelect).toHaveBeenCalledWith(next);
  });

  it('renders color swatches with selected state and forwards color selection', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityAppearanceFields {...props} />);

    expect(view.getByText('Color')).toBeTruthy();
    expect(view.getByLabelText(colorLabel(QUICK_COLORS[0])).props.accessibilityState).toEqual({
      selected: true,
    });
    expect(view.queryByLabelText(en.color_custom)).toBeNull();

    const next = QUICK_COLORS[1];
    await user.press(view.getByLabelText(colorLabel(next)));
    expect(props.onColorSelect).toHaveBeenCalledWith(next);
  });

  it('shows and selects the custom color swatch when provided', async () => {
    const user = userEvent.setup();
    const props = baseProps({ customColor: '#123456', selectedColor: '#123456' });
    const view = await render(<EntityAppearanceFields {...props} />);
    const custom = view.getByLabelText(en.color_custom);

    expect(custom.props.accessibilityState).toEqual({ selected: true });
    await user.press(custom);
    expect(props.onColorSelect).toHaveBeenCalledWith('#123456');
  });

  it('opens the color picker from the more control', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<EntityAppearanceFields {...props} />);

    await user.press(view.getByLabelText(en.color_grid_more));
    expect(props.onOpenPicker).toHaveBeenCalledTimes(1);
  });

  it('forwards picker visibility/color and select/close callbacks', async () => {
    const props = baseProps({ pickerVisible: true, selectedColor: '#123456', customColor: '#123456' });
    await render(<EntityAppearanceFields {...props} />);

    expect(pickerProps.last).toMatchObject({ visible: true, selectedColor: '#123456' });
    pickerProps.last?.onSelect('#abcdef');
    pickerProps.last?.onClose();
    expect(props.onColorSelect).toHaveBeenCalledWith('#abcdef');
    expect(props.onClosePicker).toHaveBeenCalledTimes(1);
  });
});
