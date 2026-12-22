import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ItemRowPreviews from '../../src/components/ItemRowPreviews';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { MAX_ITEM_PICTURES } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof ItemRowPreviews>[0]> = {}) {
  return {
    note: 'whole milk',
    photos: ['data:image/a', 'data:image/b'],
    showNote: true,
    showPhotos: true,
    selectMode: false,
    onOpenNote: vi.fn(),
    onOpenPhoto: vi.fn(),
    ...overrides,
  };
}

describe('ItemRowPreviews', () => {
  beforeEach(() => resetStub());

  it('renders nothing in select mode or when both previews are hidden', async () => {
    const view = await render(<ItemRowPreviews {...baseProps({ selectMode: true })} />);
    expect(view.queryByText('whole milk')).toBeNull();
    expect(view.queryByLabelText(en.item_photos_title)).toBeNull();

    await view.rerender(
      <ItemRowPreviews {...baseProps({ selectMode: false, showNote: false, showPhotos: false })} />,
    );
    expect(view.queryByText('whole milk')).toBeNull();
    expect(view.queryByLabelText(en.item_photos_title)).toBeNull();
  });

  it('renders a three-line note preview and opens it on press', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<ItemRowPreviews {...props} />);
    const note = view.getByText('whole milk');

    expect(note.props.numberOfLines).toBe(3);
    expect(note.props.ellipsizeMode).toBe('tail');
    expect(flattenStyle(note.props.style).color).toBe(darkColors.textSecondary);

    await user.press(view.getByLabelText(en.item_note_preview));
    expect(props.onOpenNote).toHaveBeenCalledTimes(1);
  });

  it('renders capped thumbnails and forwards the pressed index', async () => {
    const user = userEvent.setup();
    const photos = Array.from({ length: MAX_ITEM_PICTURES + 2 }, (_, index) => `data:image/${index}`);
    const props = baseProps({ photos });
    const view = await render(<ItemRowPreviews {...props} />);
    const thumbs = view.getAllByLabelText(en.item_photos_title);

    expect(thumbs).toHaveLength(MAX_ITEM_PICTURES);
    await user.press(thumbs[1]);
    expect(props.onOpenPhoto).toHaveBeenCalledWith(1);
  });

  it('hides photo thumbnails independently while keeping the note', async () => {
    const view = await render(<ItemRowPreviews {...baseProps({ showPhotos: false })} />);
    expect(view.getByText('whole milk')).toBeTruthy();
    expect(view.queryByLabelText(en.item_photos_title)).toBeNull();
  });

  it('applies thumbnail layout styles and image URIs', async () => {
    const props = baseProps({ photos: ['data:image/one'] });
    const view = await render(<ItemRowPreviews {...props} />);
    const thumb = view.getByLabelText(en.item_photos_title);
    const thumbStyle = flattenStyle(thumb.props.style);
    const rowStyle = flattenStyle(thumb.parent?.props.style);

    expect(thumbStyle.width).toBe(36);
    expect(thumbStyle.height).toBe(36);
    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.gap).toBe(6);
    expect(thumb.props.accessibilityRole).toBe('imagebutton');
    expect(thumb.props.hitSlop).toBeTruthy();
  });
});
