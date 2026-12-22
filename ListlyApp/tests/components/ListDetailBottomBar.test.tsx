import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import ListDetailBottomBar from '../../src/components/ListDetailBottomBar';
import { resetStub } from '../helpers/configStub';
import { AMOUNT_FORMATS } from '../../src/constants/types';
import { CURRENCY_NONE } from '../../src/constants/currencies';

type AddProps = Parameters<typeof ListDetailBottomBar>[0]['addItem'];
type SelectionProps = Parameters<typeof ListDetailBottomBar>[0]['selection'];

const seen = vi.hoisted(() => ({
  add: null as (Record<string, unknown> & AddProps) | null,
  selection: null as (Record<string, unknown> & SelectionProps) | null,
}));

vi.mock('../../src/components/AddItemBar', () => ({
  default: (props: Record<string, unknown>) => {
    seen.add = props as Record<string, unknown> & AddProps;
    return <Text testID="add-item-bar">Add bar</Text>;
  },
}));

vi.mock('../../src/components/SelectionActionBar', () => ({
  default: (props: Record<string, unknown>) => {
    seen.selection = props as Record<string, unknown> & SelectionProps;
    return <Text testID="selection-action-bar">Selection bar</Text>;
  },
}));

function addProps(): AddProps {
  return {
    listId: 4,
    existingNames: new Set(['Milk']),
    numeric: true,
    photosAllowed: false,
    amountFormat: { currency: CURRENCY_NONE, amountFormat: AMOUNT_FORMATS.comma },
    onAdded: vi.fn(),
    onSubmitOverride: vi.fn(async () => null),
  };
}

function selectionProps(): SelectionProps {
  return {
    selectedCount: 2,
    countLabel: '2 selected',
    deleteLabel: 'Delete',
    cancelLabel: 'Cancel',
    onDelete: vi.fn(),
    onCancel: vi.fn(),
    deleteAccessibilityLabel: 'Delete',
    cancelAccessibilityLabel: 'Exit select mode',
  };
}

function baseProps(overrides: Partial<Parameters<typeof ListDetailBottomBar>[0]> = {}) {
  return {
    selectMode: false,
    addItem: addProps(),
    selection: selectionProps(),
    ...overrides,
  };
}

describe('ListDetailBottomBar', () => {
  beforeEach(() => {
    resetStub();
    seen.add = null;
    seen.selection = null;
  });

  it('renders AddItemBar in non-select mode', async () => {
    const view = await render(<ListDetailBottomBar {...baseProps()} />);
    expect(view.getByTestId('add-item-bar')).toBeTruthy();
    expect(view.queryByTestId('selection-action-bar')).toBeNull();
  });

  it('renders SelectionActionBar in select mode', async () => {
    const view = await render(<ListDetailBottomBar {...baseProps({ selectMode: true })} />);
    expect(view.getByTestId('selection-action-bar')).toBeTruthy();
    expect(view.queryByTestId('add-item-bar')).toBeNull();
  });

  it('swaps the rendered bar when selectMode changes', async () => {
    const props = baseProps();
    const view = await render(<ListDetailBottomBar {...props} />);
    expect(view.getByTestId('add-item-bar')).toBeTruthy();

    await view.rerender(<ListDetailBottomBar {...props} selectMode />);
    expect(view.getByTestId('selection-action-bar')).toBeTruthy();
    expect(view.queryByTestId('add-item-bar')).toBeNull();
  });

  it('forwards all AddItemBar props unchanged', async () => {
    const props = baseProps();
    await render(<ListDetailBottomBar {...props} />);

    expect(seen.add).toEqual(props.addItem);
    expect(seen.add?.listId).toBe(4);
    expect(seen.add?.numeric).toBe(true);
    expect(seen.add?.photosAllowed).toBe(false);
    expect(seen.add?.onAdded).toBe(props.addItem.onAdded);
    expect(seen.add?.onSubmitOverride).toBe(props.addItem.onSubmitOverride);
  });

  it('forwards all SelectionActionBar props unchanged', async () => {
    const props = baseProps({ selectMode: true });
    await render(<ListDetailBottomBar {...props} />);

    expect(seen.selection).toEqual(props.selection);
    expect(seen.selection?.selectedCount).toBe(2);
    expect(seen.selection?.deleteLabel).toBe('Delete');
    expect(seen.selection?.onDelete).toBe(props.selection.onDelete);
    expect(seen.selection?.onCancel).toBe(props.selection.onCancel);
  });
});
