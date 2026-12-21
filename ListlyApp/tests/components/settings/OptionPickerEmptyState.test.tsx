import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import OptionPickerEmptyState from '../../../src/components/settings/OptionPickerEmptyState';
import { resetStub, setColors, setConfig } from '../../helpers/configStub';
import { flattenStyle } from '../../helpers/style';
import { ICONS, ICON_SIZES } from '../../../src/constants/icons';
import { SPACING } from '../../../src/constants/layout';
import { TEXT_SIZE_SCALE, TYPE_SCALE } from '../../../src/constants/typography';
import { darkColors } from '../../../src/constants/themes';

describe('OptionPickerEmptyState', () => {
  beforeEach(() => resetStub());

  it('renders the modal icon, message and hint', async () => {
    const view = await render(
      <OptionPickerEmptyState
        icon={ICONS.cash}
        message="No results found"
        hint="Try a different search"
      />,
    );
    const icon = view.getByText(ICONS.cash);

    expect(icon.props.size).toBe(ICON_SIZES.hero);
    expect(icon.props.color).toBe(darkColors.textSecondary);
    expect(view.getByText('No results found')).toBeTruthy();
    expect(view.getByText('Try a different search')).toBeTruthy();
  });

  it('hides the hint when absent', async () => {
    const view = await render(
      <OptionPickerEmptyState icon={ICONS.language} message="No results found" />,
    );

    expect(view.getByText('No results found')).toBeTruthy();
    expect(view.queryByText('Try a different search')).toBeNull();
  });

  it('uses a compact centered layout without filling the scroll area', async () => {
    const view = await render(
      <OptionPickerEmptyState icon={ICONS.cash} message="No results found" />,
    );
    const containerStyle = flattenStyle(view.getByText('No results found').parent?.props.style);

    expect(containerStyle.alignItems).toBe('center');
    expect(containerStyle.gap).toBe(SPACING.sm);
    expect(containerStyle.paddingHorizontal).toBe(SPACING.lg);
    expect(containerStyle.paddingVertical).toBe(SPACING.xxl);
    expect(containerStyle.flex).toBeUndefined();
  });

  it('uses secondary theme colors and scales message and hint typography', async () => {
    setConfig({ textSize: 'large' });
    setColors({ textSecondary: '#A0A0A0' });
    const view = await render(
      <OptionPickerEmptyState
        icon={ICONS.sort}
        message="No results found"
        hint="Try a different search"
      />,
    );
    const messageStyle = flattenStyle(view.getByText('No results found').props.style);
    const hintStyle = flattenStyle(view.getByText('Try a different search').props.style);

    expect(view.getByText(ICONS.sort).props.color).toBe('#A0A0A0');
    expect(messageStyle.color).toBe('#A0A0A0');
    expect(messageStyle.fontSize).toBe(Math.round(TYPE_SCALE.body * TEXT_SIZE_SCALE.large));
    expect(hintStyle.color).toBe('#A0A0A0');
    expect(hintStyle.fontSize).toBe(Math.round(TYPE_SCALE.caption * TEXT_SIZE_SCALE.large));
  });

  it('updates icon, message and hint on rerender', async () => {
    const view = await render(
      <OptionPickerEmptyState
        icon={ICONS.cash}
        message="No results found"
        hint="Try a different search"
      />,
    );

    await view.rerender(
      <OptionPickerEmptyState icon={ICONS.sort} message="Nothing matches" />,
    );

    expect(view.queryByText(ICONS.cash)).toBeNull();
    expect(view.getByText(ICONS.sort)).toBeTruthy();
    expect(view.getByText('Nothing matches')).toBeTruthy();
    expect(view.queryByText('Try a different search')).toBeNull();
  });
});
