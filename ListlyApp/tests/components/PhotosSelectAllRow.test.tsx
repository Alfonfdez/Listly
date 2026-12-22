import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent, within } from '@testing-library/react-native';
import PhotosSelectAllRow from '../../src/components/PhotosSelectAllRow';
import { resetStub } from '../helpers/configStub';
import { en } from '../../src/i18n/en';

function baseProps(
  overrides: Partial<Parameters<typeof PhotosSelectAllRow>[0]> = {},
): Parameters<typeof PhotosSelectAllRow>[0] {
  return {
    visibleCount: 3,
    allSelected: false,
    onToggle: vi.fn(),
    ...overrides,
  };
}

describe('PhotosSelectAllRow', () => {
  beforeEach(() => resetStub());

  it('renders the visible photo count and select-all label', async () => {
    const view = await render(<PhotosSelectAllRow {...baseProps({ visibleCount: 3 })} />);

    expect(view.getByText(en.photos_count(3))).toBeTruthy();
    expect(view.getByText(en.photos_select_all)).toBeTruthy();
    expect(view.queryByText(en.photos_deselect_all)).toBeNull();
  });

  it('shows the deselect-all label and checked state when all visible photos are selected', async () => {
    const view = await render(
      <PhotosSelectAllRow {...baseProps({ visibleCount: 2, allSelected: true })} />,
    );

    expect(view.getByText(en.photos_count(2))).toBeTruthy();
    expect(view.getByText(en.photos_deselect_all)).toBeTruthy();
    expect(view.queryByText(en.photos_select_all)).toBeNull();
    expect(view.getByRole('checkbox').props.accessibilityState).toEqual({ checked: true });
  });

  it('forwards row presses to onToggle', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(<PhotosSelectAllRow {...props} />);

    await user.press(view.getByTestId('select-all-row'));
    expect(props.onToggle).toHaveBeenCalledTimes(1);
  });

  it('renders the shared SelectAllRow structure with a checkbox role', async () => {
    const view = await render(<PhotosSelectAllRow {...baseProps()} />);
    const row = view.getByTestId('select-all-row');

    expect(row).toBeTruthy();
    expect(view.getByRole('checkbox').props.testID).toBe('select-all-row');
    expect(within(row).getByText(en.photos_count(3))).toBeTruthy();
    expect(within(row).getByText(en.photos_select_all)).toBeTruthy();
  });

  it('updates count, selected state and callback on rerender', async () => {
    const user = userEvent.setup();
    const firstToggle = vi.fn();
    const secondToggle = vi.fn();
    const view = await render(
      <PhotosSelectAllRow visibleCount={1} allSelected={false} onToggle={firstToggle} />,
    );

    await view.rerender(
      <PhotosSelectAllRow visibleCount={5} allSelected onToggle={secondToggle} />,
    );
    const row = view.getByTestId('select-all-row');
    expect(view.getByText(en.photos_count(5))).toBeTruthy();
    expect(within(row).getByText(en.photos_deselect_all)).toBeTruthy();
    expect(row.props.accessibilityState).toEqual({ checked: true });

    await user.press(row);
    expect(firstToggle).not.toHaveBeenCalled();
    expect(secondToggle).toHaveBeenCalledTimes(1);
  });
});
