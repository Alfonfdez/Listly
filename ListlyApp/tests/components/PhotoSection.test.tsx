import { flattenStyle } from '../helpers/style';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, fireEvent } from '@testing-library/react-native';
import PhotoSection from '../../src/components/PhotoSection';
import { PHOTO_METRICS } from '../../src/constants/layout';
import { darkColors } from '../../src/constants/themes';
import { resetStub } from '../helpers/configStub';

const { handlers } = vi.hoisted(() => ({
  handlers: {
    onTakePhoto: vi.fn(),
    onPickFromGallery: vi.fn(),
    onRemovePhoto: vi.fn(),
  },
}));

describe('PhotoSection', () => {
  beforeEach(() => {
    resetStub();
    handlers.onTakePhoto.mockReset();
    handlers.onPickFromGallery.mockReset();
    handlers.onRemovePhoto.mockReset();
  });

  function renderSection(photos: string[], compact = false) {
    return render(
      <PhotoSection
        photos={photos}
        onTakePhoto={handlers.onTakePhoto}
        onPickFromGallery={handlers.onPickFromGallery}
        onRemovePhoto={handlers.onRemovePhoto}
        compact={compact}
      />,
    );
  }

  it('renders the regular tile size by default', async () => {
    const view = await renderSection([]);
    expect(view.getByText('Photos')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Add photo').props.style).width).toBe(PHOTO_METRICS.regular.size);
  });

  it('hides the title in the compact section', async () => {
    const view = await renderSection([], true);
    expect(view.queryByText('Photos')).toBeNull();
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('renders the compact tile size when asked', async () => {
    const view = await renderSection([], true);
    const style = flattenStyle(view.getByLabelText('Add photo').props.style);
    expect(style.width).toBe(PHOTO_METRICS.compact.size);
    expect(style.height).toBe(PHOTO_METRICS.compact.size);
    expect(style.backgroundColor).toBe(darkColors.background);
  });

  it('keeps the surface tile background in the regular section', async () => {
    const view = await renderSection([]);
    expect(flattenStyle(view.getByLabelText('Add photo').props.style).backgroundColor).toBe(darkColors.surface);
  });

  it('renders an add button when under the limit', async () => {
    const view = await renderSection(['data:image/a']);
    expect(view.getByLabelText('Add photo')).toBeTruthy();
  });

  it('hides the add button at the maximum of 3 photos', async () => {
    const view = await renderSection(['data:image/a', 'data:image/b', 'data:image/c']);
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('shows a thumbnail and remove button per photo', async () => {
    const view = await renderSection(['data:image/a', 'data:image/b']);
    expect(view.getAllByLabelText('Remove photo')).toHaveLength(2);
  });

  it('requires confirmation before removing a photo', async () => {
    const view = await renderSection(['data:image/a']);
    fireEvent.press(view.getAllByLabelText('Remove photo')[0]);
    expect(await view.findByText('Delete this photo?')).toBeTruthy();
    expect(
      await view.findByText(
        'The photo is removed from this item. If no other item uses it, the file will be permanently deleted.',
      ),
    ).toBeTruthy();
    expect(handlers.onRemovePhoto).not.toHaveBeenCalled();

    const removes = view.getAllByLabelText('Remove photo');
    fireEvent.press(removes[removes.length - 1]);
    expect(handlers.onRemovePhoto).toHaveBeenCalledWith('data:image/a');
  });

  it('cancelling the remove confirmation keeps the photo', async () => {
    const view = await renderSection(['data:image/a']);
    fireEvent.press(view.getAllByLabelText('Remove photo')[0]);
    await view.findByText('Delete this photo?');
    fireEvent.press(view.getByLabelText('Cancel'));
    expect(handlers.onRemovePhoto).not.toHaveBeenCalled();
  });

  it('offers the source options from the add button and calls the gallery handler', async () => {
    const view = await renderSection([]);
    fireEvent.press(view.getByLabelText('Add photo'));
    expect(await view.findByText('Add from gallery')).toBeTruthy();

    fireEvent.press(view.getByText('Add from gallery'));
    expect(handlers.onPickFromGallery).toHaveBeenCalled();
  });

  it('cancel keeps the source modal closed with no photo added', async () => {
    const view = await renderSection([]);
    fireEvent.press(view.getByLabelText('Add photo'));
    await view.findByText('Add from gallery');
    fireEvent.press(view.getByLabelText('Cancel'));
    expect(handlers.onPickFromGallery).not.toHaveBeenCalled();
  });

  it('closes dialogs and invokes pending async handlers from item forms', async () => {
    const pending = () => new Promise<void>(() => {});
    const pick = vi.fn(pending);
    const remove = vi.fn(pending);
    const view = await render(
      <PhotoSection
        photos={['data:image/a']}
        onTakePhoto={handlers.onTakePhoto}
        onPickFromGallery={pick}
        onRemovePhoto={remove}
      />,
    );

    fireEvent.press(view.getByLabelText('Add photo'));
    fireEvent.press(await view.findByLabelText('Add from gallery'));
    expect(pick).toHaveBeenCalledTimes(1);

    fireEvent.press(view.getByLabelText('Remove photo'));
    await view.findByText('Delete this photo?');
    const removeButtons = view.getAllByLabelText('Remove photo');
    fireEvent.press(removeButtons[removeButtons.length - 1]);
    expect(remove).toHaveBeenCalledWith('data:image/a');
  });
});
