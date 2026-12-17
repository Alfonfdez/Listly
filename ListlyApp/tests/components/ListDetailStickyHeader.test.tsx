import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Text } from 'react-native';
import { render, within } from '@testing-library/react-native';
import ListDetailStickyHeader from '../../src/components/ListDetailStickyHeader';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { SORT_DIRECTIONS } from '../../src/utils/itemSort';

type BatchProps = Parameters<typeof ListDetailStickyHeader>[0]['batch'];

const seen = vi.hoisted(() => ({ batch: null as (Record<string, unknown> & BatchProps) | null }));

vi.mock('../../src/components/BatchToolbar', () => ({
  default: (props: Record<string, unknown>) => {
    seen.batch = props as Record<string, unknown> & BatchProps;
    return <Text testID="batch-toolbar">Batch toolbar</Text>;
  },
}));

function batchProps(): BatchProps {
  return {
    sortLabel: 'Sort items: Manual',
    sortActive: false,
    sortDirection: SORT_DIRECTIONS.asc,
    done: 2,
    total: 5,
    onOpenSort: vi.fn(),
    onCompleteAll: vi.fn(),
    onUncompleteAll: vi.fn(),
    onClearCompleted: vi.fn(),
  };
}

function baseProps(overrides: Partial<Parameters<typeof ListDetailStickyHeader>[0]> = {}) {
  return {
    header: <Text>Header</Text>,
    surfaceStyle: undefined,
    showBatchToolbar: true,
    batch: batchProps(),
    ...overrides,
  };
}

describe('ListDetailStickyHeader', () => {
  beforeEach(() => {
    resetStub();
    seen.batch = null;
  });

  it('renders the header content in the sticky header surface', async () => {
    const view = await render(<ListDetailStickyHeader {...baseProps()} />);
    expect(view.getByTestId('list-sticky')).toBeTruthy();
    const surface = view.getByTestId('list-header-surface');
    expect(within(surface).getByText('Header')).toBeTruthy();
  });

  it('merges the passed surface style with theme surface and border colors', async () => {
    const view = await render(
      <ListDetailStickyHeader {...baseProps({ surfaceStyle: { paddingTop: 10 } })} />,
    );
    const style = flattenStyle(view.getByTestId('list-header-surface').props.style);

    expect(style.paddingTop).toBe(10);
    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderBottomColor).toBe(darkColors.border);
  });

  it('hides BatchToolbar when showBatchToolbar is false', async () => {
    const view = await render(
      <ListDetailStickyHeader {...baseProps({ showBatchToolbar: false })} />,
    );
    expect(view.queryByTestId('batch-toolbar')).toBeNull();
  });

  it('shows BatchToolbar and forwards sort/count props', async () => {
    const props = baseProps();
    const view = await render(<ListDetailStickyHeader {...props} />);

    expect(view.getByTestId('batch-toolbar')).toBeTruthy();
    expect(seen.batch?.sortLabel).toBe('Sort items: Manual');
    expect(seen.batch?.sortActive).toBe(false);
    expect(seen.batch?.sortDirection).toBe(SORT_DIRECTIONS.asc);
    expect(seen.batch?.done).toBe(2);
    expect(seen.batch?.total).toBe(5);
  });

  it('forwards all batch action callbacks unchanged', async () => {
    const props = baseProps();
    await render(<ListDetailStickyHeader {...props} />);

    expect(seen.batch?.onOpenSort).toBe(props.batch.onOpenSort);
    expect(seen.batch?.onCompleteAll).toBe(props.batch.onCompleteAll);
    expect(seen.batch?.onUncompleteAll).toBe(props.batch.onUncompleteAll);
    expect(seen.batch?.onClearCompleted).toBe(props.batch.onClearCompleted);
  });
});
