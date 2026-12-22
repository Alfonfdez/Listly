import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import SelectionCheckbox from '../../src/components/SelectionCheckbox';
import { resetStub } from '../helpers/configStub';
import { darkColors } from '../../src/constants/themes';

describe('SelectionCheckbox', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the outline glyph in the secondary colour when unselected', async () => {
    const view = await render(<SelectionCheckbox selected={false} />);
    const icon = view.getByText('checkbox-outline');

    expect(icon.props.color).toBe(darkColors.textSecondary);
  });

  it('renders the filled glyph in the primary colour when selected', async () => {
    const view = await render(<SelectionCheckbox selected />);
    const icon = view.getByText('checkbox');

    expect(icon.props.color).toBe(darkColors.primary);
  });
});
