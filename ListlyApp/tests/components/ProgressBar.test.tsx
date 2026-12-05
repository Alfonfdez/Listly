import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ProgressBar, { PROGRESS_BAR_HEIGHT } from '../../src/components/ProgressBar';
import { flattenStyle } from '../helpers/style';

const COLORS = {
  barColor: '#22D3EE',
  trackBackground: 'rgba(255, 255, 255, 0.12)',
  trackBorder: 'rgba(255, 255, 255, 0.24)',
};

describe('ProgressBar', () => {
  it('renders the track and fill with their testIDs and colours', async () => {
    const view = await render(
      <ProgressBar trackTestID="track" fillTestID="fill" percent={40} {...COLORS} />,
    );

    const track = flattenStyle(view.getByTestId('track').props.style);
    const fill = flattenStyle(view.getByTestId('fill').props.style);
    expect(track.height).toBe(PROGRESS_BAR_HEIGHT);
    expect(track.backgroundColor).toBe(COLORS.trackBackground);
    expect(track.borderColor).toBe(COLORS.trackBorder);
    expect(fill.width).toBe('40%');
    expect(fill.backgroundColor).toBe(COLORS.barColor);
  });

  it('keeps a zero percent fill empty and allows 100', async () => {
    const view = await render(
      <ProgressBar trackTestID="track" fillTestID="fill" percent={0} {...COLORS} />,
    );
    expect(flattenStyle(view.getByTestId('fill').props.style).width).toBe('0%');

    await view.rerender(
      <ProgressBar trackTestID="track" fillTestID="fill" percent={100} {...COLORS} />,
    );
    expect(flattenStyle(view.getByTestId('fill').props.style).width).toBe('100%');
  });
});
