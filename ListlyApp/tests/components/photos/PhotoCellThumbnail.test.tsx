import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotoCellThumbnail from '../../../src/components/photos/PhotoCellThumbnail';
import { resetStub } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import { PHOTO_LIBRARY_METRICS } from '../../../src/constants/layout';
import { ICONS } from '../../../src/constants/icons';
import { contrastInk } from '../../../src/utils/color';
import type { PhotoEntry } from '../../../src/utils/photoLibrary';

const PHOTO: PhotoEntry = {
  uri: 'file:///photo.jpg',
  bytes: 1024,
  missing: false,
  sharedWith: 1,
  owners: [],
};

function baseProps(overrides: Partial<Parameters<typeof PhotoCellThumbnail>[0]> = {}) {
  return {
    testID: 'photos-thumb-1-0',
    photo: PHOTO,
    selected: false,
    selectMode: false,
    accessibilityLabel: 'Photo, 1 KB',
    onPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoCellThumbnail', () => {
  beforeEach(() => resetStub());

  it('renders a normal image tile and forwards presses', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoCellThumbnail {...props} />);
    const tile = view.getByTestId('photos-thumb-1-0');
    const style = flattenStyle(tile.props.style);

    expect(tile.props.accessibilityRole).toBe('imagebutton');
    expect(tile.props.accessibilityLabel).toBe('Photo, 1 KB');
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.borderWidth).toBe(PHOTO_LIBRARY_METRICS.borderWidth);
    expect(style.backgroundColor).toBe(darkColors.surface);
    await user.press(tile);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('renders the missing-photo warning icon and blocks presses', async () => {
    const user = userEvent.setup();
    const missing: PhotoEntry = { ...PHOTO, missing: true };
    const props = baseProps({ photo: missing, accessibilityLabel: 'Missing photo' });
    const view = await render(<PhotoCellThumbnail {...props} />);
    const tile = view.getByTestId('photos-thumb-1-0');

    expect(view.getByText(ICONS.alertCircle)).toBeTruthy();
    expect(tile.props.accessibilityRole).toBe('imagebutton');
    expect(tile.props.accessibilityLabel).toBe('Missing photo');
    expect(tile.props.accessibilityState).toMatchObject({ disabled: true });
    expect(tile.props.accessibilityState?.checked).toBeUndefined();
    expect(flattenStyle(tile.props.style).borderColor).toBe(darkColors.warning);
    await user.press(tile);
    expect(props.onPress).not.toHaveBeenCalled();
  });

  it('renders checkbox selection state and selected border in select mode', async () => {
    const user = userEvent.setup();
    const props = baseProps({ selectMode: true, selected: true });
    const view = await render(<PhotoCellThumbnail {...props} />);
    const tile = view.getByTestId('photos-thumb-1-0');
    const style = flattenStyle(tile.props.style);

    expect(tile.props.accessibilityRole).toBe('checkbox');
    expect(tile.props.accessibilityState).toMatchObject({ checked: true });
    expect(style.borderColor).toBe(darkColors.primary);
    expect(style.borderWidth).toBe(PHOTO_LIBRARY_METRICS.selectedBorderWidth);
    await user.press(tile);
    expect(props.onPress).toHaveBeenCalledTimes(1);
  });

  it('shows the shared-count badge with contrast ink', async () => {
    const shared: PhotoEntry = { ...PHOTO, sharedWith: 3 };
    const view = await render(<PhotoCellThumbnail {...baseProps({ photo: shared })} />);
    const count = view.getByText('3');

    expect(count).toBeTruthy();
    expect(flattenStyle(count.props.style).color).toBe(contrastInk(darkColors.primary));
  });

  it('updates tile state and callback on rerender', async () => {
    const user = userEvent.setup();
    const first = baseProps();
    const view = await render(<PhotoCellThumbnail {...first} />);
    expect(view.getByTestId('photos-thumb-1-0').props.accessibilityRole).toBe('imagebutton');

    const next = baseProps({
      photo: { ...PHOTO, sharedWith: 4 },
      selectMode: true,
      selected: true,
      accessibilityLabel: 'Selected photo',
      onPress: vi.fn(),
    });
    await view.rerender(<PhotoCellThumbnail {...next} />);
    const tile = view.getByTestId('photos-thumb-1-0');

    expect(tile.props.accessibilityRole).toBe('checkbox');
    expect(tile.props.accessibilityState).toMatchObject({ checked: true });
    expect(tile.props.accessibilityLabel).toBe('Selected photo');
    expect(view.getByText('4')).toBeTruthy();
    await user.press(tile);
    expect(first.onPress).not.toHaveBeenCalled();
    expect(next.onPress).toHaveBeenCalledTimes(1);
  });
});
