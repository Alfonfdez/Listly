import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import PhotosScreenModals from '../../../src/components/photos/PhotosScreenModals';
import { resetStub } from '../../helpers/configStub';
import { PHOTO_CONFIRM } from '../../../src/constants/types';
import { en } from '../../../src/i18n/en';
import type { PhotoOwnersTarget } from '../../../src/utils/photoLibrary';

interface ConfirmProps {
  visible: boolean;
  title: string;
  message?: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}
interface OwnersProps {
  ownersFor: PhotoOwnersTarget | null;
  onClose: () => void;
  onOpenList: (listId: number) => void;
}
interface ViewerProps {
  photos: string[];
  visible: boolean;
  selectedIndex: number;
  onClose: () => void;
}

const seen = vi.hoisted(() => ({
  confirm: null as ConfirmProps | null,
  owners: null as OwnersProps | null,
  viewer: null as ViewerProps | null,
}));

vi.mock('../../../src/components/ConfirmModal', () => ({
  default: (props: ConfirmProps) => {
    seen.confirm = props;
    return null;
  },
}));
vi.mock('../../../src/components/PhotoViewer', () => ({
  default: (props: ViewerProps) => {
    seen.viewer = props;
    return null;
  },
}));
vi.mock('../../../src/components/photos/PhotoOwnersSheet', () => ({
  default: (props: OwnersProps) => {
    seen.owners = props;
    return null;
  },
}));

const OWNERS_TARGET: PhotoOwnersTarget = {
  photo: {
    uri: 'file:///photo.jpg',
    bytes: 1024,
    missing: false,
    sharedWith: 1,
    owners: [{ listId: 1, listName: 'Groceries', itemId: 1, itemName: 'Milk' }],
  },
  currentItemId: 1,
};

function baseProps(overrides: Partial<Parameters<typeof PhotosScreenModals>[0]> = {}) {
  return {
    confirm: null as Parameters<typeof PhotosScreenModals>[0]['confirm'],
    busy: false,
    selectedCount: 2,
    missingCount: 3,
    onConfirmCancel: vi.fn(),
    onConfirmDelete: vi.fn(),
    ownersFor: null as PhotoOwnersTarget | null,
    onCloseOwners: vi.fn(),
    onOpenList: vi.fn(),
    viewer: null as { photos: string[]; index: number } | null,
    onCloseViewer: vi.fn(),
    ...overrides,
  };
}

describe('PhotosScreenModals', () => {
  beforeEach(() => {
    resetStub();
    seen.confirm = null;
    seen.owners = null;
    seen.viewer = null;
  });

  it('passes hidden/empty modal state when nothing is open', async () => {
    await render(<PhotosScreenModals {...baseProps()} />);

    expect(seen.confirm?.visible).toBe(false);
    expect(seen.owners?.ownersFor).toBeNull();
    expect(seen.viewer?.visible).toBe(false);
    expect(seen.viewer?.photos).toEqual([]);
    expect(seen.viewer?.selectedIndex).toBe(0);
  });

  it('maps the delete confirmation labels and callbacks', async () => {
    const props = baseProps({ confirm: PHOTO_CONFIRM.delete, busy: true });
    await render(<PhotosScreenModals {...props} />);

    expect(seen.confirm).toMatchObject({
      visible: true,
      title: en.photos_delete_title(2),
      message: en.photos_delete_message,
      cancelLabel: en.common_cancel,
      confirmLabel: en.select_delete,
      destructive: true,
      busy: true,
    });
    seen.confirm?.onCancel();
    seen.confirm?.onConfirm();
    expect(props.onConfirmCancel).toHaveBeenCalledTimes(1);
    expect(props.onConfirmDelete).toHaveBeenCalledTimes(1);
  });

  it('maps the missing-photo confirmation labels and callbacks', async () => {
    const props = baseProps({ confirm: PHOTO_CONFIRM.missing });
    await render(<PhotosScreenModals {...props} />);

    expect(seen.confirm).toMatchObject({
      visible: true,
      title: en.photos_remove_missing_title(3),
      message: en.photos_remove_missing_message,
      confirmLabel: en.photos_remove_missing,
      destructive: true,
      busy: false,
    });
    seen.confirm?.onConfirm();
    expect(props.onConfirmDelete).toHaveBeenCalledTimes(1);
  });

  it('forwards owners sheet props', async () => {
    const props = baseProps({ ownersFor: OWNERS_TARGET });
    await render(<PhotosScreenModals {...props} />);

    expect(seen.owners?.ownersFor).toBe(OWNERS_TARGET);
    seen.owners?.onClose();
    seen.owners?.onOpenList(7);
    expect(props.onCloseOwners).toHaveBeenCalledTimes(1);
    expect(props.onOpenList).toHaveBeenCalledWith(7);
  });

  it('forwards viewer props', async () => {
    const props = baseProps({ viewer: { photos: ['file:///a.jpg', 'file:///b.jpg'], index: 1 } });
    await render(<PhotosScreenModals {...props} />);

    expect(seen.viewer).toMatchObject({
      photos: ['file:///a.jpg', 'file:///b.jpg'],
      visible: true,
      selectedIndex: 1,
    });
    seen.viewer?.onClose();
    expect(props.onCloseViewer).toHaveBeenCalledTimes(1);
  });
});
