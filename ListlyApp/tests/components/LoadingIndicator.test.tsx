import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import LoadingIndicator from '../../src/components/LoadingIndicator';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';

describe('LoadingIndicator', () => {
  beforeEach(() => {
    resetStub();
  });

  it('centers a large primary spinner in a full-area container', async () => {
    const view = await render(<LoadingIndicator />);

    const container = flattenStyle(view.getByTestId('loading-indicator').props.style);
    expect(container).toMatchObject({
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    });

    const spinner = view.getByTestId('loading-spinner');
    expect(spinner.props.size).toBe('large');
    expect(spinner.props.color).toBe(darkColors.primary);
  });
});
