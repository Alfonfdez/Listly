import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ListDetailItemEditModal, {
  type EditState,
} from '../../src/components/ListDetailItemEditModal';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';
import type { AmountFormatOptions } from '../../src/utils/numeric';
import type { Item } from '../../src/database/types';

interface FormModalProps {
  visible: boolean;
  title: string;
  initialName: string;
  initialNote: string;
  initialPhotos: string[];
  existingNames: ReadonlySet<string>;
  allowDelete: boolean;
  numeric?: boolean;
  photosAllowed?: boolean;
  amountFormat?: { currency: string; amountFormat: string };
  initialAmountMinor?: number | null;
  initialQuantity?: number;
  createdAt?: string;
  updatedAt?: string | null;
  onCancel: () => void;
  onSave: (
    name: string,
    note: string | null,
    photos: string[],
    amountMinor: number | null,
    quantity: number,
  ) => Promise<void>;
  onDelete: () => Promise<boolean>;
}

const seen = vi.hoisted(() => ({ form: null as FormModalProps | null }));

vi.mock('../../src/components/ItemFormModal', () => ({
  default: (props: FormModalProps) => {
    seen.form = props;
    return null;
  },
}));

const ITEM: Item = {
  id: 1,
  list_id: 1,
  name: 'Tomates',
  checked: 0,
  note: 'ripe',
  pictures: JSON.stringify(['file:///tomato-1.jpg', 'file:///tomato-2.jpg']),
  amount_minor: 450,
  quantity: 2,
  position: 0,
  created_at: '2026-12-01T10:00:00.000Z',
  updated_at: '2026-12-02T11:30:00.000Z',
};

const AMOUNT_FORMAT: Required<AmountFormatOptions> = {
  currency: CURRENCY_NONE,
  amountFormat: AMOUNT_FORMATS.plain,
};

function baseProps(overrides: Partial<Parameters<typeof ListDetailItemEditModal>[0]> = {}) {
  const edit: EditState = {
    item: null,
    names: new Set<string>(),
    onCancel: vi.fn(),
    onSave: vi.fn(async () => {}),
    onDelete: vi.fn(async () => true),
  };
  return {
    numeric: false,
    locked: false,
    amountFormat: AMOUNT_FORMAT,
    edit,
    ...overrides,
  };
}

describe('ListDetailItemEditModal', () => {
  beforeEach(() => {
    resetStub();
    seen.form = null;
  });

  it('hides the form and passes defaults when no item is being edited', async () => {
    const props = baseProps();
    await render(<ListDetailItemEditModal {...props} />);

    expect(seen.form).toMatchObject({
      visible: false,
      title: en.item_edit_title,
      initialName: '',
      initialNote: '',
      initialPhotos: [],
      existingNames: props.edit.names,
      allowDelete: true,
      numeric: false,
      photosAllowed: true,
      amountFormat: AMOUNT_FORMAT,
      initialAmountMinor: null,
      initialQuantity: 0,
      createdAt: undefined,
      updatedAt: undefined,
    });
  });

  it('maps every field from the edited item', async () => {
    const props = baseProps({ edit: { ...baseProps().edit, item: ITEM } });
    await render(<ListDetailItemEditModal {...props} />);

    expect(seen.form).toMatchObject({
      visible: true,
      initialName: 'Tomates',
      initialNote: 'ripe',
      initialPhotos: ['file:///tomato-1.jpg', 'file:///tomato-2.jpg'],
      initialAmountMinor: 450,
      initialQuantity: 2,
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T11:30:00.000Z',
    });
  });

  it('forwards existing names, numeric flags and edit callbacks', async () => {
    const edit: EditState = {
      item: ITEM,
      names: new Set(['Tomates', 'Milk']),
      onCancel: vi.fn(),
      onSave: vi.fn(async () => {}),
      onDelete: vi.fn(async () => true),
    };
    const props = baseProps({ numeric: true, edit });
    await render(<ListDetailItemEditModal {...props} />);

    expect(seen.form).toMatchObject({
      existingNames: edit.names,
      numeric: true,
      allowDelete: true,
    });
    seen.form?.onCancel();
    seen.form?.onDelete();
    await seen.form?.onSave('Tomates', 'ripe', ['file:///a.jpg'], 550, 3);
    expect(edit.onCancel).toHaveBeenCalledTimes(1);
    expect(edit.onDelete).toHaveBeenCalledTimes(1);
    expect(edit.onSave).toHaveBeenCalledWith('Tomates', 'ripe', ['file:///a.jpg'], 550, 3);
  });

  it('disallows photos while locked and allows them when unlocked', async () => {
    const props = baseProps({ locked: true });
    const view = await render(<ListDetailItemEditModal {...props} />);
    expect(seen.form?.photosAllowed).toBe(false);

    await view.rerender(<ListDetailItemEditModal {...props} locked={false} />);
    expect(seen.form?.photosAllowed).toBe(true);
  });

  it('updates visibility and item-derived values when the edit item changes', async () => {
    const props = baseProps();
    const view = await render(<ListDetailItemEditModal {...props} />);
    expect(seen.form?.visible).toBe(false);

    const changed: Item = {
      ...ITEM,
      id: 2,
      name: 'Pan',
      note: null,
      pictures: null,
      amount_minor: null,
      quantity: 1,
      updated_at: ITEM.created_at,
    };
    await view.rerender(
      <ListDetailItemEditModal
        {...props}
        edit={{ ...props.edit, item: changed }}
      />,
    );

    expect(seen.form).toMatchObject({
      visible: true,
      initialName: 'Pan',
      initialNote: '',
      initialPhotos: [],
      initialAmountMinor: null,
      initialQuantity: 1,
      updatedAt: ITEM.created_at,
    });
  });
});
