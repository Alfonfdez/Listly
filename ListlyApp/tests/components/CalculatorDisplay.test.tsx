import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import CalculatorDisplay from '../../src/components/CalculatorDisplay';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { FONT_WEIGHT } from '../../src/constants/typography';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<Parameters<typeof CalculatorDisplay>[0]> = {}) {
  return {
    expression: '12.5',
    decimalSeparator: '.',
    hasError: false,
    liveResult: 12.5,
    ...overrides,
  };
}

describe('CalculatorDisplay', () => {
  beforeEach(() => resetStub());

  it('renders expression and prefixed live result with a dot separator', async () => {
    const view = await render(<CalculatorDisplay {...baseProps()} />);
    expect(view.getByTestId('calc-expression').props.children).toBe('12.5');
    expect(view.getByTestId('calc-result').props.children).toBe('= 12.5');
  });

  it('converts expression and result dots to the configured comma separator', async () => {
    const view = await render(
      <CalculatorDisplay {...baseProps({ decimalSeparator: ',', liveResult: 3.25, expression: '1.5+1.75' })} />,
    );
    expect(view.getByTestId('calc-expression').props.children).toBe('1,5+1,75');
    expect(view.getByTestId('calc-result').props.children).toBe('= 3,25');
  });

  it('shows single-space placeholders for empty expression and null result', async () => {
    const view = await render(
      <CalculatorDisplay {...baseProps({ expression: '', liveResult: null })} />,
    );
    expect(view.getByTestId('calc-expression').props.children).toBe(' ');
    expect(view.getByTestId('calc-result').props.children).toBe(' ');
  });

  it('shows the localized error label and hides the result on error', async () => {
    const view = await render(
      <CalculatorDisplay {...baseProps({ hasError: true, liveResult: null })} />,
    );
    expect(view.getByTestId('calc-result').props.children).toBe(en.calc_error);
    expect(view.queryByText('= 12.5')).toBeNull();
  });

  it('applies right alignment and expression/result typography/colors', async () => {
    const view = await render(<CalculatorDisplay {...baseProps()} />);
    const expression = view.getByTestId('calc-expression');
    const result = view.getByTestId('calc-result');
    const expressionStyle = flattenStyle(expression.props.style);
    const resultStyle = flattenStyle(result.props.style);

    expect(expressionStyle.textAlign).toBe('right');
    expect(expressionStyle.color).toBe(darkColors.textSecondary);
    expect(resultStyle.textAlign).toBe('right');
    expect(resultStyle.fontWeight).toBe(FONT_WEIGHT.bold);
    expect(resultStyle.color).toBe(darkColors.text);
  });
});
