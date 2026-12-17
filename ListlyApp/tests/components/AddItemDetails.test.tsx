import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ComponentProps } from 'react';
import { render, userEvent } from '@testing-library/react-native';
import AddItemDetails from '../../src/components/AddItemDetails';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { en } from '../../src/i18n/en';

type Props = ComponentProps<typeof AddItemDetails>;

function baseProps(overrides: Partial<Props> = {}): Props {
  return {
    canAddDetails: true,
    noteExpanded: true,
    showNotes: true,
    showPhotos: true,
    noteAtMax: false,
    noteLineHeight: 20,
    noteInputHeight: 60,
    draft: {
      note: 'existing note',
      setNote: vi.fn(),
      photos: [],
      handleTakePhoto: vi.fn(),
      handlePickFromGallery: vi.fn(),
      handleRemovePhoto: vi.fn(),
    },
    ...overrides,
  };
}

describe('AddItemDetails', () => {
  beforeEach(() => {
    resetStub();
  });

  it('renders nothing when details are collapsed', async () => {
    const view = await render(<AddItemDetails {...baseProps({ noteExpanded: false })} />);
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('renders nothing when details are unavailable', async () => {
    const view = await render(<AddItemDetails {...baseProps({ canAddDetails: false })} />);
    expect(view.queryByLabelText('Note')).toBeNull();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });

  it('renders the note field with metrics, hint and typing callback', async () => {
    const user = userEvent.setup();
    const props = baseProps({ noteAtMax: true });
    const view = await render(<AddItemDetails {...props} />);

    const input = view.getByLabelText('Note');
    expect(input.props.value).toBe('existing note');
    expect(input.props.numberOfLines).toBe(3);
    expect(input.props.accessibilityHint).toBe(en.item_max_length_reached);
    const style = flattenStyle(input.props.style);
    expect(style.height).toBe(60);
    expect(style.lineHeight).toBe(20);
    expect(style.paddingVertical).toBe(8);

    await user.type(input, 'x');
    expect(props.draft.setNote).toHaveBeenCalled();
  });

  it('renders the compact photo section and opens the source picker', async () => {
    const user = userEvent.setup();
    const view = await render(
      <AddItemDetails {...baseProps({ showNotes: false, showPhotos: true })} />,
    );

    expect(view.queryByLabelText('Note')).toBeNull();
    await user.press(view.getByLabelText('Add photo'));
    expect(await view.findByText('Add from gallery')).toBeTruthy();
  });

  it('hides photos independently and leaves the note hint unset under the limit', async () => {
    const view = await render(
      <AddItemDetails {...baseProps({ showNotes: true, showPhotos: false })} />,
    );

    const input = view.getByLabelText('Note');
    expect(input.props.accessibilityHint).toBeUndefined();
    expect(view.queryByLabelText('Add photo')).toBeNull();
  });
});
