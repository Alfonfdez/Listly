import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ListsEmptyState from '../../src/components/ListsEmptyState';
import { resetStub } from '../helpers/configStub';
import { ICONS } from '../../src/constants/icons';
import { en } from '../../src/i18n/en';

describe('ListsEmptyState', () => {
  beforeEach(() => resetStub());

  it('shows the search no-results state while searching regardless of mode', async () => {
    const view = await render(<ListsEmptyState mode="home" searching />);

    expect(view.getByText(ICONS.search)).toBeTruthy();
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByText(en.home_empty_all)).toBeNull();
    expect(view.queryByText(en.home_empty_all_hint)).toBeNull();
  });

  it('uses the collection empty copy in collection detail mode', async () => {
    const view = await render(<ListsEmptyState mode="collection" searching={false} />);

    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText(en.collection_empty)).toBeTruthy();
    expect(view.getByText(en.collection_empty_hint)).toBeTruthy();
  });

  it('uses the collections empty copy in collections mode', async () => {
    const view = await render(<ListsEmptyState mode="collections" searching={false} />);

    expect(view.getByText(ICONS.collection)).toBeTruthy();
    expect(view.getByText(en.collections_empty)).toBeTruthy();
    expect(view.getByText(en.collections_empty_hint)).toBeTruthy();
  });

  it('uses home and list fallback copy for home and lists modes', async () => {
    const home = await render(<ListsEmptyState mode="home" searching={false} />);
    expect(home.getByText(ICONS.home)).toBeTruthy();
    expect(home.getByText(en.home_empty_all)).toBeTruthy();
    expect(home.getByText(en.home_empty_all_hint)).toBeTruthy();

    const lists = await render(<ListsEmptyState mode="lists" searching={false} />);
    expect(lists.getByText(ICONS.list)).toBeTruthy();
    expect(lists.getByText(en.home_empty)).toBeTruthy();
    expect(lists.getByText(en.home_empty_hint)).toBeTruthy();
  });

  it('updates copy and icon when mode/searching change on rerender', async () => {
    const view = await render(<ListsEmptyState mode="home" searching />);
    expect(view.getByText(en.home_no_results)).toBeTruthy();

    await view.rerender(<ListsEmptyState mode="collections" searching={false} />);
    expect(view.queryByText(en.home_no_results)).toBeNull();
    expect(view.getByText(en.collections_empty)).toBeTruthy();

    await view.rerender(<ListsEmptyState mode="collections" searching />);
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByText(en.collections_empty)).toBeNull();
  });
});
