import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import DetailProgressSection from '../../src/components/DetailProgressSection';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { ensureContrast, withAlpha } from '../../src/utils/color';
import { ALPHA_TRACK } from '../../src/components/componentStyles';

const VALUE = { percent: 13.956, percentText: '13.96', doneText: '3.20', totalText: '22.93' };

function renderSection(overrides: Partial<Parameters<typeof DetailProgressSection>[0]> = {}) {
  return render(
    <DetailProgressSection
      color="#22D3EE"
      progressLabel="2/5"
      progressPercent={40}
      progressPercentText="40.00"
      {...overrides}
    />,
  );
}

describe('DetailProgressSection', () => {
  beforeEach(() => resetStub());

  it('renders the count row with label, formatted percent and bar', async () => {
    const view = await renderSection();

    const row = view.getByTestId('header-count-row');
    expect(within(row).getByText('2/5')).toBeTruthy();
    expect(within(row).getByText('40.00 %')).toBeTruthy();
    expect(view.getByTestId('progress-track')).toBeTruthy();
    expect(view.getByTestId('progress-fill')).toBeTruthy();
  });

  it('omits the percent text and count bar without progress values', async () => {
    const view = await renderSection({
      progressLabel: '2/5',
      progressPercent: undefined,
      progressPercentText: undefined,
    });

    const row = view.getByTestId('header-count-row');
    expect(within(row).getByText('2/5')).toBeTruthy();
    expect(within(row).queryByText(/ %$/)).toBeNull();
    expect(view.queryByTestId('progress-track')).toBeNull();
  });

  it('renders the value bar with numbers, percentage and combined a11y label', async () => {
    const view = await renderSection({ progressLabel: '', valueProgress: VALUE });

    expect(view.getByTestId('value-bar-slot')).toBeTruthy();
    expect(view.getByText('3.20 / 22.93')).toBeTruthy();
    expect(view.getByText('13.96 %')).toBeTruthy();
    expect(view.getByLabelText('Value progress: 3.20 / 22.93, 13.96 %')).toBeTruthy();
    expect(view.getByTestId('value-progress-track')).toBeTruthy();
    expect(view.getByTestId('value-progress-fill')).toBeTruthy();
  });

  it('omits the count row and value slot when there is no progress', async () => {
    const view = await renderSection({
      progressLabel: '',
      progressPercent: undefined,
      progressPercentText: undefined,
      valueProgress: undefined,
    });

    expect(view.queryByTestId('header-count-row')).toBeNull();
    expect(view.queryByTestId('progress-track')).toBeNull();
    expect(view.queryByTestId('value-bar-slot')).toBeNull();
  });

  it('applies contrast-adjusted fill and alpha track colors to both bars', async () => {
    const view = await renderSection({
      color: darkColors.background,
      valueProgress: VALUE,
    });
    const expectedFill = ensureContrast(darkColors.background, darkColors.background);
    const expectedTrack = withAlpha(darkColors.textSecondary, ALPHA_TRACK);

    expect(flattenStyle(view.getByTestId('progress-fill').props.style).backgroundColor).toBe(expectedFill);
    expect(flattenStyle(view.getByTestId('value-progress-fill').props.style).backgroundColor).toBe(expectedFill);
    expect(flattenStyle(view.getByTestId('progress-track').props.style).backgroundColor).toBe(expectedTrack);
    expect(flattenStyle(view.getByTestId('value-progress-track').props.style).backgroundColor).toBe(expectedTrack);
  });
});
