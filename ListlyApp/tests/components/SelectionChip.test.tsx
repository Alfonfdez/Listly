import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import SelectionChip from '../../src/components/SelectionChip';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { ICON_SIZES } from '../../src/constants/icons';

describe('SelectionChip', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders the default chip and the unselected outline glyph', async () => {
    const view = await render(<SelectionChip selected={false} />);

    const chip = flattenStyle(view.getByTestId('selection-chip').props.style);
    expect(chip.width).toBe(28);
    expect(chip.height).toBe(28);
    expect(chip.backgroundColor).toBe(darkColors.background);
    expect(chip.borderColor).toBe(darkColors.border);

    const glyph = view.getByText('checkbox-outline');
    expect(glyph.props.size).toBe(ICON_SIZES.md);
    expect(glyph.props.color).toBe(darkColors.textSecondary);
  });

  it('fills the glyph with the primary colour and accepts custom sizes', async () => {
    const view = await render(<SelectionChip selected size={20} glyphSize={ICON_SIZES.xxs} />);

    expect(flattenStyle(view.getByTestId('selection-chip').props.style).width).toBe(20);

    const glyph = view.getByText('checkbox');
    expect(glyph.props.size).toBe(ICON_SIZES.xxs);
    expect(glyph.props.color).toBe(darkColors.primary);
  });
});
