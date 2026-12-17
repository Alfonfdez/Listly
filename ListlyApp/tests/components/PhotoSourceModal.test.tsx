import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotoSourceModal from '../../src/components/PhotoSourceModal';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

function baseProps() {
  return {
    visible: true,
    onClose: vi.fn(),
    onTakePhoto: vi.fn(),
    onPickFromGallery: vi.fn(),
  };
}

describe('PhotoSourceModal', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the title, camera/gallery options and cancel footer', async () => {
    const view = await render(<PhotoSourceModal {...baseProps()} />);
    expect(view.getByText(en.item_photos_add)).toBeTruthy();
    expect(view.getByLabelText(en.item_photos_take)).toBeTruthy();
    expect(view.getByLabelText(en.item_photos_gallery)).toBeTruthy();
    expect(view.getByLabelText(en.common_cancel)).toBeTruthy();
  });

  it('invokes onTakePhoto when the camera option is pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSourceModal {...props} />);

    await user.press(view.getByLabelText(en.item_photos_take));
    expect(props.onTakePhoto).toHaveBeenCalledTimes(1);
  });

  it('invokes onPickFromGallery when the gallery option is pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSourceModal {...props} />);

    await user.press(view.getByLabelText(en.item_photos_gallery));
    expect(props.onPickFromGallery).toHaveBeenCalledTimes(1);
  });

  it('invokes onClose when Cancel is pressed', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSourceModal {...props} />);

    await user.press(view.getByLabelText(en.common_cancel));
    expect(props.onClose).toHaveBeenCalledTimes(1);
  });

  it('invokes a pending async picker handler immediately', async () => {
    const user = userEvent.setup();
    const pending = vi.fn(() => new Promise<void>(() => {}));
    const view = await render(
      <PhotoSourceModal {...baseProps()} onPickFromGallery={pending} />,
    );

    await user.press(view.getByLabelText(en.item_photos_gallery));
    expect(pending).toHaveBeenCalledTimes(1);
  });
});
