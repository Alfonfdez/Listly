import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import { CopyFeedback, type CopyFeedbackProps } from '../../src/components/CopyFeedback';
import { resetStub, setConfig } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { COPY_ACTIONS } from '../../src/constants/types';
import { FEEDBACK_LINE_HEIGHT } from '../../src/constants/layout';
import { FONT_WEIGHT, TEXT_SIZE_SCALE, TYPE_SCALE } from '../../src/constants/typography';
import { darkColors } from '../../src/constants/themes';
import { en } from '../../src/i18n/en';

function baseProps(overrides: Partial<CopyFeedbackProps> = {}): CopyFeedbackProps {
  return {
    copiedAction: null,
    copiedToName: null,
    ...overrides,
  };
}

describe('CopyFeedback', () => {
  beforeEach(() => resetStub());

  it('renders nothing without a notice or copied action', async () => {
    const view = await render(<CopyFeedback {...baseProps()} />);
    expect(view.toJSON()).toBeNull();
  });

  it('renders copied-names feedback with green semibold single-line live-region styling', async () => {
    const view = await render(
      <CopyFeedback {...baseProps({ copiedAction: COPY_ACTIONS.names })} />,
    );
    const text = view.getByText(en.list_copied_names);
    const style = flattenStyle(text.props.style);

    expect(text.props.numberOfLines).toBe(1);
    expect(text.props.accessibilityLiveRegion).toBe('polite');
    expect(style.color).toBe(darkColors.green);
    expect(style.fontWeight).toBe(FONT_WEIGHT.semibold);
    expect(style.flexShrink).toBe(1);
    expect(style.fontSize).toBe(TYPE_SCALE.caption);
    expect(style.lineHeight).toBe(FEEDBACK_LINE_HEIGHT);
  });

  it('renders copied-notes and copied-to-list feedback variants', async () => {
    const notes = await render(
      <CopyFeedback {...baseProps({ copiedAction: COPY_ACTIONS.all })} />,
    );
    expect(notes.getByText(en.list_copied_notes)).toBeTruthy();

    const toList = await render(
      <CopyFeedback
        {...baseProps({ copiedAction: COPY_ACTIONS.toList, copiedToName: 'Recipes' })}
      />,
    );
    expect(toList.getByText(en.list_copied_to('Recipes'))).toBeTruthy();
  });

  it('renders a notice with precedence over copied action and target name', async () => {
    const view = await render(
      <CopyFeedback
        {...baseProps({
          copiedAction: COPY_ACTIONS.toList,
          copiedToName: 'Recipes',
          notice: 'Moved to Kitchen',
        })}
      />,
    );

    expect(view.getByText('Moved to Kitchen')).toBeTruthy();
    expect(view.queryByText(en.list_copied_to('Recipes'))).toBeNull();
  });

  it('scales feedback typography with the configured text size and updates on rerender', async () => {
    const props = baseProps({ copiedAction: COPY_ACTIONS.names });
    const view = await render(<CopyFeedback {...props} />);

    setConfig({ textSize: 'large' });
    await view.rerender(<CopyFeedback {...props} />);
    const largeStyle = flattenStyle(view.getByText(en.list_copied_names).props.style);
    const scale = TEXT_SIZE_SCALE.large;
    expect(largeStyle.fontSize).toBe(Math.round(TYPE_SCALE.caption * scale));
    expect(largeStyle.lineHeight).toBe(Math.round(FEEDBACK_LINE_HEIGHT * scale));

    await view.rerender(<CopyFeedback {...baseProps({ notice: 'Copied to clipboard' })} />);
    expect(view.queryByText(en.list_copied_names)).toBeNull();
    expect(view.getByText('Copied to clipboard')).toBeTruthy();

    await view.rerender(<CopyFeedback {...baseProps()} />);
    expect(view.toJSON()).toBeNull();
  });
});
