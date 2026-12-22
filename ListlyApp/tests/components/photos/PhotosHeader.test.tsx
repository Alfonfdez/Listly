import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, userEvent } from '@testing-library/react-native';
import PhotosHeader from '../../../src/components/photos/PhotosHeader';
import { PHOTO_TEST_IDS } from '../../../src/components/photos/testIds';
import { resetStub } from '../../helpers/configStub';
import { en } from '../../../src/i18n/en';

function baseProps() {
  return {
    summary: undefined,
    missingCount: 0,
    missingOnly: false,
    onToggleMissing: vi.fn(),
    onRemoveMissing: vi.fn(),
    searchActive: false,
    query: '',
    onQueryChange: vi.fn(),
  };
}

describe('PhotosHeader', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the summary card without missing card or search by default', async () => {
    const view = await render(<PhotosHeader {...baseProps()} />);
    expect(view.getByTestId(PHOTO_TEST_IDS.summary)).toBeTruthy();
    expect(view.queryByTestId(PHOTO_TEST_IDS.missingCard)).toBeNull();
    expect(view.queryByPlaceholderText(en.photos_search_placeholder)).toBeNull();
  });

  it('renders the missing card and forwards toggle/remove callbacks', async () => {
    const user = userEvent.setup();
    const props = baseProps();
    const view = await render(
      <PhotosHeader {...props} missingCount={2} missingOnly={false} />,
    );

    expect(view.getByTestId(PHOTO_TEST_IDS.missingCard)).toBeTruthy();
    expect(view.getByLabelText(en.photos_show_missing)).toBeTruthy();
    expect(view.getByLabelText(en.photos_remove_missing)).toBeTruthy();

    await user.press(view.getByTestId(PHOTO_TEST_IDS.missingToggle));
    await user.press(view.getByTestId(PHOTO_TEST_IDS.removeMissing));
    expect(props.onToggleMissing).toHaveBeenCalledTimes(1);
    expect(props.onRemoveMissing).toHaveBeenCalledTimes(1);
  });

  it('shows the show-all label when missingOnly is active', async () => {
    const view = await render(
      <PhotosHeader {...baseProps()} missingCount={2} missingOnly />,
    );
    expect(view.getByLabelText(en.photos_show_all)).toBeTruthy();
  });

  it('shows search and forwards query/clear callbacks', async () => {
    const user = userEvent.setup();
    const props = { ...baseProps(), searchActive: true, query: 'sunset' };
    const view = await render(<PhotosHeader {...props} />);

    const input = view.getByPlaceholderText(en.photos_search_placeholder);
    expect(input.props.value).toBe('sunset');
    input.props.onChangeText('beach');
    expect(props.onQueryChange).toHaveBeenCalledWith('beach');

    await user.press(view.getByLabelText(en.common_clear_search));
    expect(props.onQueryChange).toHaveBeenLastCalledWith('');
  });

  it('hides the clear button while the query is empty', async () => {
    const view = await render(
      <PhotosHeader {...baseProps()} searchActive query="" />,
    );
    expect(view.getByPlaceholderText(en.photos_search_placeholder)).toBeTruthy();
    expect(view.queryByLabelText(en.common_clear_search)).toBeNull();
  });

  it('keeps search visible in select mode when searchActive is true', async () => {
    const view = await render(
      <PhotosHeader
        {...baseProps()}
        searchActive
        query="sunset"
      />,
    );
    expect(view.getByPlaceholderText(en.photos_search_placeholder).props.value).toBe('sunset');
    expect(view.getByTestId(PHOTO_TEST_IDS.summary)).toBeTruthy();
  });
});
