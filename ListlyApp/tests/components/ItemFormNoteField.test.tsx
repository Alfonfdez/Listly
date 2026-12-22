import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react-native';
import ItemFormNoteField from '../../src/components/ItemFormNoteField';
import { resetStub } from '../helpers/configStub';
import { flattenStyle } from '../helpers/style';
import { darkColors } from '../../src/constants/themes';
import { EDIT_ITEM_NOTE_LINES } from '../../src/constants/layout';
import { MAX_ITEM_NOTE_LENGTH } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

type Draft = Parameters<typeof ItemFormNoteField>[0]['draft'];

function baseProps(overrides: Partial<Parameters<typeof ItemFormNoteField>[0]> = {}) {
  const draft: Draft = {
    note: 'medium roast',
    setNote: vi.fn(),
  };
  return {
    draft,
    noteInputHeight: 80,
    fieldLineHeight: 22,
    noteBlockY: { current: 0 },
    onFocus: vi.fn(),
    ...overrides,
  };
}

describe('ItemFormNoteField', () => {
  beforeEach(() => resetStub());

  it('renders the note value, label and character counter', async () => {
    const view = await render(<ItemFormNoteField {...baseProps()} />);
    expect(view.getByText(en.item_note_label)).toBeTruthy();
    expect(view.getByText(`12/${MAX_ITEM_NOTE_LENGTH}`)).toBeTruthy();

    const input = view.getByLabelText(en.item_note_label);
    expect(input.props.value).toBe('medium roast');
  });

  it('forwards note typing and focus to the callbacks', async () => {
    const props = baseProps();
    const view = await render(<ItemFormNoteField {...props} />);
    const input = view.getByLabelText(en.item_note_label);

    input.props.onChangeText('whole bean');
    expect(props.draft.setNote).toHaveBeenCalledWith('whole bean');

    input.props.onFocus();
    expect(props.onFocus).toHaveBeenCalledTimes(1);
  });

  it('tracks the note block vertical position on layout', async () => {
    const props = baseProps();
    const view = await render(<ItemFormNoteField {...props} />);
    const input = view.getByLabelText(en.item_note_label);

    input.parent!.parent!.props.onLayout({ nativeEvent: { layout: { y: 128 } } });
    expect(props.noteBlockY.current).toBe(128);
  });

  it('applies multiline props, sizing and padding styles', async () => {
    const view = await render(<ItemFormNoteField {...baseProps({ noteInputHeight: 92, fieldLineHeight: 25 })} />);
    const input = view.getByLabelText(en.item_note_label);
    const style = flattenStyle(input.props.style);

    expect(input.props.multiline).toBe(true);
    expect(input.props.numberOfLines).toBe(EDIT_ITEM_NOTE_LINES);
    expect(style.height).toBe(92);
    expect(style.lineHeight).toBe(25);
    expect(style.paddingVertical).toBe(10);
  });

  it('shows a zero counter and normal field surface for an empty note', async () => {
    const view = await render(
      <ItemFormNoteField {...baseProps({ draft: { note: '', setNote: vi.fn() } })} />,
    );
    const input = view.getByLabelText(en.item_note_label);

    expect(view.getByText(`0/${MAX_ITEM_NOTE_LENGTH}`)).toBeTruthy();
    expect(flattenStyle(input.props.style).borderColor).toBe(darkColors.border);
    expect(flattenStyle(input.props.style).backgroundColor).toBe(darkColors.background);
  });
});
