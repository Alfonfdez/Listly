import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import { flattenStyle } from '../helpers/style';
import { resetStub } from '../helpers/configStub';
import ModalHeader from '../../src/components/ModalHeader';
import { ALPHA_TINT } from '../../src/components/componentStyles';
import { darkColors } from '../../src/constants/themes';
import { withAlpha } from '../../src/utils/color';

describe('ModalHeader', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders a centered title and subtitle next to the icon badge', async () => {
    const view = await render(
      <ModalHeader title="Delete list?" subtitle="This cannot be undone" />,
    );

    expect(view.getByTestId('modal-header-badge', { includeHiddenElements: true })).toBeTruthy();
    expect(flattenStyle(view.getByTestId('modal-header-row').props.style).alignItems).toBe('center');
    expect(flattenStyle(view.getByText('Delete list?').props.style).textAlign).toBe('center');
    expect(view.getByText('This cannot be undone')).toBeTruthy();
  });

  it('tints the badge with the requested tone', async () => {
    const view = await render(<ModalHeader title="Duplicate list" tone="accent" />);

    const badge = flattenStyle(
      view.getByTestId('modal-header-badge', { includeHiddenElements: true }).props.style,
    );
    expect(badge.backgroundColor).toBe(withAlpha(darkColors.accent, ALPHA_TINT));
  });
});
