import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import PhotosEmptyState from '../../../src/components/photos/PhotosEmptyState';
import { resetStub } from '../../helpers/configStub';
import { en } from '../../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof PhotosEmptyState>[0]> = {}) {
  return {
    query: '',
    missingOnly: false,
    hasError: false,
    ...overrides,
  };
}

describe('PhotosEmptyState', () => {
  beforeEach(() => resetStub());

  it('shows the empty-library message and hint by default', async () => {
    const view = await render(<PhotosEmptyState {...baseProps()} />);
    expect(view.getByText(en.photos_empty)).toBeTruthy();
    expect(view.getByText(en.photos_empty_hint)).toBeTruthy();
    expect(view.queryByText(en.home_no_results)).toBeNull();
  });

  it('shows no-results for a non-blank query', async () => {
    const view = await render(<PhotosEmptyState {...baseProps({ query: 'sunset' })} />);
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByText(en.photos_empty)).toBeNull();
  });

  it('keeps the empty-library message for a whitespace-only query', async () => {
    const view = await render(<PhotosEmptyState {...baseProps({ query: '   ' })} />);
    expect(view.getByText(en.photos_empty)).toBeTruthy();
    expect(view.getByText(en.photos_empty_hint)).toBeTruthy();
    expect(view.queryByText(en.home_no_results)).toBeNull();
  });

  it('shows no-results when the missing-only filter is active', async () => {
    const view = await render(<PhotosEmptyState {...baseProps({ missingOnly: true })} />);
    expect(view.getByText(en.home_no_results)).toBeTruthy();
    expect(view.queryByText(en.photos_empty)).toBeNull();
  });

  it('omits the hint when the library has an error', async () => {
    const view = await render(<PhotosEmptyState {...baseProps({ hasError: true })} />);
    expect(view.getByText(en.photos_empty)).toBeTruthy();
    expect(view.queryByText(en.photos_empty_hint)).toBeNull();
  });
});
