import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react-native';
import PhotoSectionHeader from '../../src/components/photos/PhotoSectionHeader';
import { resetStub } from '../helpers/configStub';

describe('PhotoSectionHeader', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a collection header with a chevron and its count', async () => {
    const onPress = vi.fn();
    const view = await render(
      <PhotoSectionHeader
        variant="collection"
        testID="photos-collection-1"
        name="Home"
        icon="folder-outline"
        color="#A855F7"
        photoCount={1}
        bytes={2048}
        onPress={onPress}
        showChevron
      />,
    );

    expect(view.getByText('Home')).toBeTruthy();
    expect(view.getByText('1 photo · 2 KB')).toBeTruthy();
    expect(view.getByText('folder-outline').props.size).toBe(16);
    expect(view.getByText('chevron-forward')).toBeTruthy();

    await fireEvent.press(view.getByTestId('photos-collection-1'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders a list header without a chevron and respects disabled', async () => {
    const onPress = vi.fn();
    const view = await render(
      <PhotoSectionHeader
        variant="list"
        testID="photos-list-header-1"
        name="Groceries"
        icon="cart-outline"
        color="#22D3EE"
        photoCount={2}
        bytes={2048}
        onPress={onPress}
        disabled
      />,
    );

    expect(view.getByText('2 photos · 2 KB')).toBeTruthy();
    expect(view.getByText('cart-outline').props.size).toBe(14);
    expect(view.queryByText('chevron-forward')).toBeNull();

    await fireEvent.press(view.getByTestId('photos-list-header-1'));
    expect(onPress).not.toHaveBeenCalled();
  });
});
