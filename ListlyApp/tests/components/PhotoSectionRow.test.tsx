import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotoSectionRow from '../../src/components/PhotoSectionRow';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { PHOTO_METRICS } from '../../src/constants/layout';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof PhotoSectionRow>[0]> = {}) {
  return {
    photos: ['data:image/a', 'data:image/b'],
    metrics: PHOTO_METRICS.regular,
    backgroundColor: darkColors.surface,
    borderColor: darkColors.border,
    canAddMore: true,
    removeLabel: en.item_photos_remove,
    addLabel: en.item_photos_add,
    onRemovePhoto: vi.fn(),
    onAddPress: vi.fn(),
    ...overrides,
  };
}

describe('PhotoSectionRow', () => {
  beforeEach(() => resetStub());

  it('renders one preview tile per photo and the trailing add tile', async () => {
    const view = await render(<PhotoSectionRow {...baseProps()} />);
    const images = view.getAllByTestId('photo-section-tile-image');

    expect(images).toHaveLength(2);
    expect(images[0].props.source).toEqual([{ uri: 'data:image/a' }]);
    expect(images[1].props.source).toEqual([{ uri: 'data:image/b' }]);
    const tileStyle = flattenStyle(images[0].parent?.props.style);
    expect(tileStyle.width).toBe(PHOTO_METRICS.regular.size);
    expect(tileStyle.height).toBe(PHOTO_METRICS.regular.size);
    expect(tileStyle.backgroundColor).toBe(darkColors.surface);
    expect(view.getByLabelText(en.item_photos_add)).toBeTruthy();
  });

  it('applies the regular row gap and forwards remove/add labels to the controls', async () => {
    const view = await render(<PhotoSectionRow {...baseProps()} />);
    const firstImage = view.getAllByTestId('photo-section-tile-image')[0];
    const rowStyle = flattenStyle(firstImage.parent?.parent?.parent?.props.style);

    expect(rowStyle.flexDirection).toBe('row');
    expect(rowStyle.gap).toBe(PHOTO_METRICS.regular.rowGap);
    expect(view.getAllByLabelText(en.item_photos_remove)).toHaveLength(2);
    expect(view.getAllByLabelText(en.item_photos_add)).toHaveLength(1);
  });

  it('forwards add and per-photo remove presses', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotoSectionRow {...props} />);

    await user.press(view.getByLabelText(en.item_photos_add));
    expect(props.onAddPress).toHaveBeenCalledTimes(1);

    await user.press(view.getAllByLabelText(en.item_photos_remove)[1]);
    expect(props.onRemovePhoto).toHaveBeenCalledTimes(1);
    expect(props.onRemovePhoto).toHaveBeenCalledWith('data:image/b');
  });

  it('uses compact metrics for previews, badges, add tile and row gap', async () => {
    const view = await render(
      <PhotoSectionRow
        {...baseProps({ photos: ['data:image/c'], metrics: PHOTO_METRICS.compact })}
      />,
    );
    const image = view.getByTestId('photo-section-tile-image');
    const tileStyle = flattenStyle(image.parent?.props.style);
    const rowStyle = flattenStyle(image.parent?.parent?.parent?.props.style);
    const remove = view.getByLabelText(en.item_photos_remove);
    const add = view.getByLabelText(en.item_photos_add);

    expect(tileStyle.width).toBe(PHOTO_METRICS.compact.size);
    expect(tileStyle.height).toBe(PHOTO_METRICS.compact.size);
    expect(rowStyle.gap).toBe(PHOTO_METRICS.compact.rowGap);
    expect(flattenStyle(remove.props.style).width).toBe(PHOTO_METRICS.compact.removeBadgeSize);
    expect(flattenStyle(add.props.style).width).toBe(PHOTO_METRICS.compact.size);
    expect(flattenStyle(add.props.style).height).toBe(PHOTO_METRICS.compact.size);
  });

  it('hides the add tile when at the limit and updates on rerender', async () => {
    const user = userEvent.setup();
    const firstRemove = vi.fn();
    const secondRemove = vi.fn();
    const firstAdd = vi.fn();
    const secondAdd = vi.fn();
    const view = await render(
      <PhotoSectionRow
        {...baseProps({
          canAddMore: false,
          onRemovePhoto: firstRemove,
          onAddPress: firstAdd,
        })}
      />,
    );
    expect(view.queryByLabelText(en.item_photos_add)).toBeNull();

    await view.rerender(
      <PhotoSectionRow
        photos={['data:image/d']}
        metrics={PHOTO_METRICS.compact}
        backgroundColor={darkColors.background}
        borderColor={darkColors.primary}
        canAddMore={false}
        removeLabel="Delete photo"
        addLabel="Take photo"
        onRemovePhoto={secondRemove}
        onAddPress={secondAdd}
      />,
    );
    const image = view.getByTestId('photo-section-tile-image');
    expect(image.props.source).toEqual([{ uri: 'data:image/d' }]);
    const tileStyle = flattenStyle(image.parent?.props.style);
    expect(tileStyle.width).toBe(PHOTO_METRICS.compact.size);
    expect(tileStyle.backgroundColor).toBe(darkColors.background);
    expect(view.queryByLabelText(en.item_photos_remove)).toBeNull();
    expect(view.queryByLabelText(en.item_photos_add)).toBeNull();

    await user.press(view.getByLabelText('Delete photo'));
    expect(firstRemove).not.toHaveBeenCalled();
    expect(secondRemove).toHaveBeenCalledWith('data:image/d');
    expect(firstAdd).not.toHaveBeenCalled();
    expect(secondAdd).not.toHaveBeenCalled();
  });
});
