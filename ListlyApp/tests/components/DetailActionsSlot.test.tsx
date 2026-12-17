import { beforeEach, describe, expect, it } from 'vitest';
import { Text } from 'react-native';
import { render, within } from '@testing-library/react-native';
import DetailActionsSlot from '../../src/components/DetailActionsSlot';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { FEEDBACK_LINE_HEIGHT } from '../../src/constants/layout';

describe('DetailActionsSlot', () => {
  beforeEach(() => resetStub());

  it('renders nothing without trailing content', async () => {
    const view = await render(<DetailActionsSlot feedback={<Text>Saved</Text>} />);
    expect(view.queryByTestId('header-actions-row')).toBeNull();
    expect(view.queryByTestId('header-feedback')).toBeNull();
  });

  it('renders trailing content inside the actions row', async () => {
    const view = await render(<DetailActionsSlot trailing={<Text>Actions</Text>} />);
    const row = view.getByTestId('header-actions-row');
    expect(within(row).getByText('Actions')).toBeTruthy();
  });

  it('keeps feedback in its own slot outside the actions row', async () => {
    const view = await render(
      <DetailActionsSlot trailing={<Text>Actions</Text>} feedback={<Text>Copied 3 items</Text>} />,
    );
    const row = view.getByTestId('header-actions-row');
    const feedback = view.getByTestId('header-feedback');

    expect(within(feedback).getByText('Copied 3 items')).toBeTruthy();
    expect(within(row).queryByText('Copied 3 items')).toBeNull();
    expect(within(feedback).queryByText('Actions')).toBeNull();
  });

  it('applies block gap and action row layout styles', async () => {
    const view = await render(<DetailActionsSlot trailing={<Text>Actions</Text>} />);
    const row = view.getByTestId('header-actions-row');
    const style = flattenStyle(row.props.style);
    const block = flattenStyle(row.parent?.props.style);

    expect(block.gap).toBe(2);
    expect(style.flexDirection).toBe('row');
    expect(style.alignItems).toBe('center');
    expect(style.justifyContent).toBe('flex-end');
    expect(style.flexShrink).toBe(1);
  });

  it('reserves the scaled feedback line height', async () => {
    const view = await render(
      <DetailActionsSlot trailing={<Text>Actions</Text>} feedback={<Text>Saved</Text>} />,
    );
    const feedbackStyle = flattenStyle(view.getByTestId('header-feedback').props.style);

    expect(feedbackStyle.minHeight).toBe(FEEDBACK_LINE_HEIGHT);
    expect(feedbackStyle.justifyContent).toBe('center');
    expect(feedbackStyle.alignItems).toBe('flex-end');
  });
});
