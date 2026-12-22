import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import ModalMessage from '../../src/components/ModalMessage';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { TYPE_SCALE } from '../../src/constants/typography';

describe('ModalMessage', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders centered secondary body copy by default', async () => {
    const view = await render(<ModalMessage message="Delete this list?" />);

    const styles = flattenStyle(view.getByText('Delete this list?').props.style);
    expect(styles.color).toBe(darkColors.textSecondary);
    expect(styles.fontSize).toBe(TYPE_SCALE.body);
    expect(styles.fontWeight).toBe('500');
    expect(styles.textAlign).toBe('center');
    expect(styles.marginTop).toBe(8);
  });

  it('paints danger copy red', async () => {
    const view = await render(<ModalMessage message="Blocked" tone="danger" />);

    const styles = flattenStyle(view.getByText('Blocked').props.style);
    expect(styles.color).toBe(darkColors.red);
    expect(styles.fontSize).toBe(TYPE_SCALE.body);
  });

  it('uses the label size for hint copy', async () => {
    const view = await render(<ModalMessage message="Hint" size="label" />);

    const styles = flattenStyle(view.getByText('Hint').props.style);
    expect(styles.color).toBe(darkColors.textSecondary);
    expect(styles.fontSize).toBe(TYPE_SCALE.label);
  });
});
