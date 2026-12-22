import { describe, expect, it } from 'vitest';
import { resolveModalFooterState } from '../../src/utils/modalFooter';

describe('resolveModalFooterState', () => {
  it('prefers close over cancel and hides confirm with a close label', () => {
    expect(resolveModalFooterState({
      closeLabel: 'Close',
      cancelLabel: 'Cancel',
      hasOnCancel: true,
      confirmLabel: 'Save',
    })).toEqual({
      secondary: 'close',
      showConfirm: false,
      confirmInactive: false,
      confirmBg: 'primary',
      confirmFg: 'background',
    });
  });

  it('shows cancel only when both label and handler exist', () => {
    expect(resolveModalFooterState({
      cancelLabel: 'Cancel',
      hasOnCancel: true,
    }).secondary).toBe('cancel');
    expect(resolveModalFooterState({
      cancelLabel: 'Cancel',
      hasOnCancel: false,
    }).secondary).toBeNull();
    expect(resolveModalFooterState({
      cancelLabel: '',
      hasOnCancel: true,
    }).secondary).toBeNull();
    expect(resolveModalFooterState({ hasOnCancel: true }).secondary).toBeNull();
  });

  it('shows confirm only without a close label and with a defined confirm label', () => {
    expect(resolveModalFooterState({
      confirmLabel: 'Save',
      hasOnCancel: true,
    }).showConfirm).toBe(true);
    expect(resolveModalFooterState({
      confirmLabel: '',
      hasOnCancel: true,
    }).showConfirm).toBe(true);
    expect(resolveModalFooterState({
      confirmLabel: undefined,
      hasOnCancel: true,
    }).showConfirm).toBe(false);
    expect(resolveModalFooterState({
      closeLabel: 'Close',
      confirmLabel: 'Save',
      hasOnCancel: true,
    }).showConfirm).toBe(false);
  });

  it('marks disabled or loading confirm inactive and disabled overrides destructive colors', () => {
    const disabled = resolveModalFooterState({
      confirmLabel: 'Delete',
      hasOnCancel: true,
      confirmDisabled: true,
      destructive: true,
    });
    expect(disabled).toMatchObject({
      confirmInactive: true,
      confirmBg: 'surface',
      confirmFg: 'textSecondary',
    });

    const loading = resolveModalFooterState({
      confirmLabel: 'Delete',
      hasOnCancel: true,
      confirmLoading: true,
      destructive: true,
    });
    expect(loading).toMatchObject({
      confirmInactive: true,
      confirmBg: 'danger',
      confirmFg: 'background',
    });
  });

  it('uses danger colors for enabled destructive confirm and primary by default', () => {
    expect(resolveModalFooterState({
      confirmLabel: 'Delete',
      hasOnCancel: true,
      destructive: true,
    })).toMatchObject({
      confirmInactive: false,
      confirmBg: 'danger',
      confirmFg: 'background',
    });

    expect(resolveModalFooterState({
      confirmLabel: 'Save',
      hasOnCancel: true,
    })).toMatchObject({
      confirmInactive: false,
      confirmBg: 'primary',
      confirmFg: 'background',
    });
  });
});
