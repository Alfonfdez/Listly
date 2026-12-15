import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub, setConfig } from '../helpers/configStub';
import { resetFontScale, setFontScale } from '../helpers/dimensions';
import BatchToolbar from '../../src/components/BatchToolbar';

const baseProps = {
  sortLabel: 'Sort items: Manual',
  sortActive: false,
  sortDirection: 'asc' as const,
  done: 1,
  total: 2,
  onOpenSort: vi.fn(),
  onCompleteAll: vi.fn(),
  onUncompleteAll: vi.fn(),
  onClearCompleted: vi.fn(),
};

describe('BatchToolbar', () => {
  beforeEach(() => {
    resetStub();
    resetFontScale();
    vi.clearAllMocks();
  });

  it('renders the sort chip and all three bulk actions', async () => {
    const user = userEvent.setup();
    const view = await render(<BatchToolbar {...baseProps} />);

    expect(flattenStyle(view.getByTestId('list-batch-area').props.style)).toBeTruthy();
    expect(view.getByTestId('sort-chip')).toBeTruthy();
    expect(view.getByText('All')).toBeTruthy();
    expect(view.getByText('None')).toBeTruthy();
    expect(view.getByText('Clear')).toBeTruthy();
    expect(flattenStyle(view.getByLabelText('Clear completed').props.style).flexBasis).toBeUndefined();

    await user.press(view.getByLabelText('Complete all'));
    expect(baseProps.onCompleteAll).toHaveBeenCalledTimes(1);
  });

  it('wraps bulk actions with a wider basis at very large effective scale', async () => {
    setConfig({ textSize: 'large' });
    setFontScale(1.4);
    const view = await render(<BatchToolbar {...baseProps} />);
    try {
      const row = view.getByTestId('sort-chip').parent;
      expect(flattenStyle(row?.props.style).flexWrap).toBe('wrap');
      const clear = flattenStyle(view.getByLabelText('Clear completed').props.style);
      expect(clear.flexBasis).toBe('42%');
      expect(clear.flexGrow).toBe(1);
    } finally {
      view.unmount();
      resetFontScale();
    }
  });
});
