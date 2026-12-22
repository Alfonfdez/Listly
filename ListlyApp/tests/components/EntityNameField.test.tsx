import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import EntityNameField from '../../src/components/EntityNameField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { FORM_INPUT_HEIGHT } from '../../src/constants/layout';

function baseProps(overrides: Partial<Parameters<typeof EntityNameField>[0]> = {}) {
  return {
    label: 'Name',
    value: 'Groceries',
    maxLength: 100,
    error: null as string | null,
    invalid: false,
    onChangeText: vi.fn(),
    onBlur: vi.fn(),
    ...overrides,
  };
}

describe('EntityNameField', () => {
  beforeEach(() => resetStub());

  it('renders label/placeholder, value and char counter', async () => {
    const view = await render(<EntityNameField {...baseProps()} />);
    expect(view.getByText('Name')).toBeTruthy();
    expect(view.getByText('9/100')).toBeTruthy();

    const input = view.getByLabelText('Name');
    expect(input.props.value).toBe('Groceries');
    expect(input.props.placeholder).toBe('Name');
  });

  it('forwards text changes and blur', async () => {
    const props = baseProps();
    const view = await render(<EntityNameField {...props} />);
    const input = view.getByLabelText('Name');

    input.props.onChangeText('Shopping');
    input.props.onBlur();
    expect(props.onChangeText).toHaveBeenCalledWith('Shopping');
    expect(props.onBlur).toHaveBeenCalledTimes(1);
  });

  it('shows the validation error and red border when invalid', async () => {
    const view = await render(
      <EntityNameField {...baseProps({ invalid: true, error: 'Name is required' })} />,
    );
    const input = view.getByLabelText('Name');

    expect(view.getByText('Name is required')).toBeTruthy();
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.red);
  });

  it('uses the normal border and no error text when valid', async () => {
    const view = await render(<EntityNameField {...baseProps()} />);
    const input = view.getByLabelText('Name');

    expect(view.queryByText('Name is required')).toBeNull();
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.border);
  });

  it('applies maxLength and the fixed input height metrics', async () => {
    const view = await render(<EntityNameField {...baseProps({ maxLength: 50 })} />);
    const input = view.getByLabelText('Name');
    const style = flattenStyle(input.props.style);

    expect(input.props.maxLength).toBe(50);
    expect(style.height).toBe(FORM_INPUT_HEIGHT);
    expect(style.backgroundColor).toBe(darkColors.surface);
  });
});
