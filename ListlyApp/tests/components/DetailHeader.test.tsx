import { describe, expect, it, beforeEach } from 'vitest';
import { Text } from 'react-native';
import { render, within } from '@testing-library/react-native';
import DetailHeader from '../../src/components/DetailHeader';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';

function renderHeader(overrides: Partial<Parameters<typeof DetailHeader>[0]> = {}) {
  const props = {
    icon: 'cart-outline' as const,
    color: '#22D3EE',
    name: 'Groceries',
    progressLabel: '2/5',
    onEdit: () => {},
    editAccessibilityLabel: 'Edit list',
    progressPercent: 40,
    progressPercentText: '40.00',
    ...overrides,
  };
  return render(<DetailHeader {...props} />);
}

describe('DetailHeader', () => {
  beforeEach(() => resetStub());

  it('renders the item progress bar without a value bar on standard lists', async () => {
    const view = await renderHeader();
    expect(view.getByText('2/5')).toBeTruthy();
    expect(view.queryByText('3.20 / 22.93')).toBeNull();
    expect(view.queryByTestId('value-bar-slot')).toBeNull();
  });

  it('gives the name two lines and puts actions, counters and percentages in their rows', async () => {
    const longName = 'A very long list name that should be ellipsized at the end of the row';
    const view = await renderHeader({
      name: longName,
      trailing: <Text>Actions</Text>,
    });

    const name = view.getByText(longName);
    const nameStyle = flattenStyle(name.props.style);
    expect(nameStyle.color).toBe(darkColors.text);
    expect(nameStyle.flex).toBe(1);
    expect(name.props.numberOfLines).toBe(2);
    expect(name.props.ellipsizeMode).toBe('tail');

    const actionsRow = view.getByTestId('header-actions-row');
    expect(within(actionsRow).getByText('Actions')).toBeTruthy();

    const countRow = view.getByTestId('header-count-row');
    expect(within(countRow).getByText('2/5')).toBeTruthy();
    expect(within(countRow).getByText('40.00 %')).toBeTruthy();
  });

  it('reserves a feedback slot under the actions and keeps it out of that row', async () => {
    const view = await renderHeader({
      trailing: <Text>Actions</Text>,
      feedback: <Text>Copied 7 items</Text>,
    });

    const actionsRow = view.getByTestId('header-actions-row');
    expect(within(actionsRow).queryByText('Copied 7 items')).toBeNull();
    expect(within(view.getByTestId('header-feedback')).getByText('Copied 7 items')).toBeTruthy();
    expect(within(view.getByTestId('header-feedback')).queryByText('Actions')).toBeNull();
  });

  it('renders the value bar with done/total numbers, a percentage and a combined a11y label', async () => {
    const view = await renderHeader({
      valueProgress: { percent: 13.956, percentText: '13.96', doneText: '3.20', totalText: '22.93' },
    });
    expect(view.getByText('3.20 / 22.93')).toBeTruthy();
    expect(view.getByText('13.96 %')).toBeTruthy();
    expect(view.getByLabelText('Value progress: 3.20 / 22.93, 13.96 %')).toBeTruthy();
  });

  it('renders the value bar in the zero state (0.00 / 0.00 · 0.00 %)', async () => {
    const view = await renderHeader({
      valueProgress: { percent: 0, percentText: '0.00', doneText: '0.00', totalText: '0.00' },
    });
    expect(view.getByText('0.00 / 0.00')).toBeTruthy();
    expect(view.getByText('0.00 %')).toBeTruthy();
    expect(view.getByTestId('value-bar-slot')).toBeTruthy();
  });
});
