import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import ListsFab from '../../src/components/ListsFab';
import { resetStub } from '../helpers/configStub';
import { ROUTES, type ListViewMode } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate }),
}));

function baseProps(
  overrides: Partial<Parameters<typeof ListsFab>[0]> = {},
): Parameters<typeof ListsFab>[0] {
  return {
    mode: 'home' as ListViewMode,
    onOpenChooser: vi.fn(),
    ...overrides,
  };
}

describe('ListsFab', () => {
  beforeEach(() => {
    resetStub();
    navigate.mockReset();
  });

  it('opens the chooser on Home without navigating', async () => {
    const user = userEvent.setup();
    const props = baseProps({ mode: 'home' });
    const view = await render(<ListsFab {...props} />);
    const fab = view.getByLabelText(en.home_add);

    expect(fab.props.accessibilityRole).toBe('button');
    await user.press(fab);
    expect(props.onOpenChooser).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('navigates to create a collection from Collections mode with the collection label', async () => {
    const user = userEvent.setup();
    const props = baseProps({ mode: 'collections' });
    const view = await render(<ListsFab {...props} />);

    await user.press(view.getByLabelText(en.home_add_collection_fab));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(ROUTES.CreateCollection);
    expect(props.onOpenChooser).not.toHaveBeenCalled();
  });

  it('navigates to create a list inside the current collection from Collection detail mode', async () => {
    const user = userEvent.setup();
    const props = baseProps({ mode: 'collection', collectionId: 10 });
    const view = await render(<ListsFab {...props} />);

    await user.press(view.getByLabelText(en.home_add));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(ROUTES.CreateList, { collectionId: 10 });
    expect(props.onOpenChooser).not.toHaveBeenCalled();
  });

  it('navigates to create a standalone list from Lists mode', async () => {
    const user = userEvent.setup();
    const props = baseProps({ mode: 'lists' });
    const view = await render(<ListsFab {...props} />);

    await user.press(view.getByLabelText(en.home_add));
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledWith(ROUTES.CreateList);
    expect(props.onOpenChooser).not.toHaveBeenCalled();
  });

  it('updates label, destination and chooser callback on rerender', async () => {
    const user = userEvent.setup();
    const firstOpen = vi.fn();
    const secondOpen = vi.fn();
    const view = await render(<ListsFab mode="home" onOpenChooser={firstOpen} />);

    await view.rerender(<ListsFab mode="collections" onOpenChooser={secondOpen} />);
    expect(view.queryByLabelText(en.home_add)).toBeNull();
    const collectionsFab = view.getByLabelText(en.home_add_collection_fab);
    await user.press(collectionsFab);
    expect(navigate).toHaveBeenCalledWith(ROUTES.CreateCollection);
    expect(firstOpen).not.toHaveBeenCalled();
    expect(secondOpen).not.toHaveBeenCalled();

    navigate.mockClear();
    await view.rerender(
      <ListsFab mode="collection" collectionId={42} onOpenChooser={secondOpen} />,
    );
    await user.press(view.getByLabelText(en.home_add));
    expect(navigate).toHaveBeenCalledWith(ROUTES.CreateList, { collectionId: 42 });
  });
});
