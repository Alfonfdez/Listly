import { beforeEach, describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render } from '@testing-library/react-native';
import PhotoCardShell from '../../../src/components/photos/PhotoCardShell';
import { resetStub, setColors } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { darkColors } from '../../../src/constants/themes';
import { PHOTO_CARD_METRICS, PHOTO_LIBRARY_METRICS } from '../../../src/constants/layout';

function baseProps(overrides: Partial<Parameters<typeof PhotoCardShell>[0]> = {}) {
  return {
    testID: 'photos-card-standalone',
    children: <Text>Card content</Text>,
    ...overrides,
  };
}

describe('PhotoCardShell', () => {
  beforeEach(() => resetStub());

  it('renders children inside the card testID', async () => {
    const view = await render(<PhotoCardShell {...baseProps()} />);

    expect(view.getByTestId('photos-card-standalone')).toBeTruthy();
    expect(view.getByText('Card content')).toBeTruthy();
  });

  it('applies surface, border and card geometry styles', async () => {
    const view = await render(<PhotoCardShell {...baseProps()} />);
    const style = flattenStyle(view.getByTestId('photos-card-standalone').props.style);

    expect(style.backgroundColor).toBe(darkColors.surface);
    expect(style.borderColor).toBe(darkColors.border);
    expect(style.marginHorizontal).toBe(PHOTO_CARD_METRICS.page.gutter);
    expect(style.marginTop).toBe(PHOTO_CARD_METRICS.card.marginTop);
    expect(style.borderWidth).toBe(1);
    expect(style.borderLeftWidth).toBe(PHOTO_LIBRARY_METRICS.cardAccentWidth);
    expect(style.borderRadius).toBe(PHOTO_LIBRARY_METRICS.cardRadius);
    expect(style.paddingBottom).toBe(PHOTO_CARD_METRICS.card.paddingBottom);
  });

  it('sets the left accent color only when provided', async () => {
    const plain = await render(<PhotoCardShell {...baseProps()} />);
    expect(flattenStyle(plain.getByTestId('photos-card-standalone').props.style).borderLeftColor).toBeUndefined();

    const accented = await render(
      <PhotoCardShell {...baseProps({ testID: 'photos-collection-card-3', accentColor: '#123456' })} />,
    );
    expect(flattenStyle(accented.getByTestId('photos-collection-card-3').props.style).borderLeftColor)
      .toBe('#123456');
  });

  it('applies the standalone top margin while preserving card geometry', async () => {
    const view = await render(<PhotoCardShell {...baseProps({ standalone: true })} />);
    const style = flattenStyle(view.getByTestId('photos-card-standalone').props.style);

    expect(style.marginTop).toBe(PHOTO_CARD_METRICS.card.standaloneMarginTop);
    expect(style.borderLeftWidth).toBe(PHOTO_LIBRARY_METRICS.cardAccentWidth);
    expect(style.borderRadius).toBe(PHOTO_LIBRARY_METRICS.cardRadius);
  });

  it('updates testID, accent, standalone margin and theme colors on rerender', async () => {
    const view = await render(<PhotoCardShell {...baseProps()} />);
    setColors({ surface: '#111111', border: '#222222' });
    await view.rerender(
      <PhotoCardShell
        testID="photos-collection-card-9"
        accentColor="#ABCDEF"
        standalone
      >
        <Text>Updated content</Text>
      </PhotoCardShell>,
    );
    const style = flattenStyle(view.getByTestId('photos-collection-card-9').props.style);

    expect(view.getByText('Updated content')).toBeTruthy();
    expect(style.backgroundColor).toBe('#111111');
    expect(style.borderColor).toBe('#222222');
    expect(style.borderLeftColor).toBe('#ABCDEF');
    expect(style.marginTop).toBe(PHOTO_CARD_METRICS.card.standaloneMarginTop);
  });
});
