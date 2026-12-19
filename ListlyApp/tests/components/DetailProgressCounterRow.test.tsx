import { beforeEach, describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react-native';
import DetailProgressCounterRow from '../../src/components/DetailProgressCounterRow';
import { resetStub, setColors, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';

function baseProps(
  overrides: Partial<Parameters<typeof DetailProgressCounterRow>[0]> = {},
) {
  return {
    left: '2/5',
    right: '40.00 %',
    ...overrides,
  };
}

describe('DetailProgressCounterRow', () => {
  beforeEach(() => resetStub());

  it('renders left and right text with testID and space-between row layout', async () => {
    const view = await render(
      <DetailProgressCounterRow {...baseProps({ testID: 'header-count-row' })} />,
    );
    const row = view.getByTestId('header-count-row');
    const style = flattenStyle(row.props.style);

    expect(within(row).getByText('2/5')).toBeTruthy();
    expect(within(row).getByText('40.00 %')).toBeTruthy();
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('space-between');
    expect(style.gap).toBe(8);
  });

  it('applies medium secondary caption typography to both text nodes', async () => {
    const view = await render(<DetailProgressCounterRow {...baseProps()} />);
    const left = view.getByText('2/5');
    const right = view.getByText('40.00 %');

    for (const node of [left, right]) {
      const style = flattenStyle(node.props.style);
      expect(style.color).toBe(darkColors.textSecondary);
      expect(style.fontWeight).toBe(FONT_WEIGHT.medium);
      expect(style.fontSize).toBe(TYPE_SCALE.caption);
    }
  });

  it('omits the right text when right is undefined or empty', async () => {
    const noRight = await render(<DetailProgressCounterRow {...baseProps({ right: undefined })} />);
    expect(noRight.getByText('2/5')).toBeTruthy();
    expect(noRight.queryByText('40.00 %')).toBeNull();

    const emptyRight = await render(<DetailProgressCounterRow {...baseProps({ right: '' })} />);
    expect(emptyRight.getByText('2/5')).toBeTruthy();
    expect(emptyRight.queryByText('40.00 %')).toBeNull();
  });

  it('forwards accessibilityLabel and renders both values verbatim', async () => {
    const view = await render(
      <DetailProgressCounterRow
        left="3.20 / 22.93"
        right="13.96 %"
        accessibilityLabel="Value progress: 3.20 / 22.93, 13.96 %"
      />,
    );
    const row = view.getByLabelText('Value progress: 3.20 / 22.93, 13.96 %');

    expect(within(row).getByText('3.20 / 22.93')).toBeTruthy();
    expect(within(row).getByText('13.96 %')).toBeTruthy();
  });

  it('updates texts, testID and typography on rerender with theme and text-size changes', async () => {
    setConfig({ textSize: 'large' });
    setColors({ textSecondary: '#A0A0A0' });
    const props = baseProps({ testID: 'header-count-row' });
    const view = await render(<DetailProgressCounterRow {...props} />);

    await view.rerender(
      <DetailProgressCounterRow
        {...props}
        left="7/9"
        right="77.78 %"
        testID="updated-count-row"
      />,
    );
    const row = view.getByTestId('updated-count-row');
    const leftStyle = flattenStyle(within(row).getByText('7/9').props.style);

    expect(view.queryByTestId('header-count-row')).toBeNull();
    expect(view.queryByText('2/5')).toBeNull();
    expect(leftStyle.color).toBe('#A0A0A0');
    expect(leftStyle.fontSize).toBe(Math.round(TYPE_SCALE.caption * TEXT_SIZE_SCALE.large));
  });
});
