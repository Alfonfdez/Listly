import { describe, expect, it } from 'vitest';
import { resolveCopyFeedbackText } from '../../src/utils/copyFeedback';
import { COPY_ACTIONS } from '../../src/constants/types';
import { en } from '../../src/i18n/en';

const BASE = {
  copiedAction: null as null | (typeof COPY_ACTIONS)[keyof typeof COPY_ACTIONS],
  copiedToName: null as string | null,
  notice: undefined as string | undefined,
  labels: en,
};

describe('resolveCopyFeedbackText', () => {
  it('prefers notice over every copy action and target name', () => {
    const notice = 'Moved to Kitchen';
    expect(resolveCopyFeedbackText({
      ...BASE,
      notice,
      copiedAction: COPY_ACTIONS.toList,
      copiedToName: 'Recipes',
    })).toBe(notice);
    expect(resolveCopyFeedbackText({
      ...BASE,
      notice,
      copiedAction: COPY_ACTIONS.names,
    })).toBe(notice);
  });

  it('uses the target name for to-list feedback', () => {
    expect(resolveCopyFeedbackText({
      ...BASE,
      copiedAction: COPY_ACTIONS.toList,
      copiedToName: 'Recipes',
    })).toBe(en.list_copied_to('Recipes'));
  });

  it('uses the copied-notes label for all content', () => {
    expect(resolveCopyFeedbackText({
      ...BASE,
      copiedAction: COPY_ACTIONS.all,
    })).toBe(en.list_copied_notes);
  });

  it('uses the copied-names label for names', () => {
    expect(resolveCopyFeedbackText({
      ...BASE,
      copiedAction: COPY_ACTIONS.names,
    })).toBe(en.list_copied_names);
  });

  it('falls back to copied names for to-list without target and null action', () => {
    expect(resolveCopyFeedbackText({
      ...BASE,
      copiedAction: COPY_ACTIONS.toList,
      copiedToName: null,
    })).toBe(en.list_copied_names);
    expect(resolveCopyFeedbackText(BASE)).toBe(en.list_copied_names);
  });
});
