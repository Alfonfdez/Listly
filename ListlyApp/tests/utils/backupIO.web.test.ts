import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_BACKUP_BYTES } from '../../src/constants/types';
import { BackupFileTooLargeError } from '../../src/utils/errors';
import { ShareResult } from '../../src/constants/shareResult';

interface FakeAnchor {
  href: string;
  download: string;
  click: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
}

interface FakeInput {
  type: string;
  accept: string;
  style: Record<string, string>;
  files: { size: number }[] | null;
  onchange: (() => void) | null;
  click: ReturnType<typeof vi.fn>;
  remove: ReturnType<typeof vi.fn>;
}

interface FakeDom {
  anchor: FakeAnchor;
  input: FakeInput;
  appendChild: ReturnType<typeof vi.fn>;
  createObjectURL: ReturnType<typeof vi.fn>;
  revokeObjectURL: ReturnType<typeof vi.fn>;
  focus: (() => void) | null;
}

function installWebDom(): FakeDom {
  const anchor: FakeAnchor = {
    href: '',
    download: '',
    click: vi.fn(),
    remove: vi.fn(),
  };
  const input: FakeInput = {
    type: '',
    accept: '',
    style: {},
    files: null,
    onchange: null,
    click: vi.fn(),
    remove: vi.fn(),
  };
  const appendChild = vi.fn();
  const createObjectURL = vi.fn(() => 'blob:listly');
  const revokeObjectURL = vi.fn();
  const focus: { current: (() => void) | null } = { current: null };

  vi.stubGlobal('document', {
    createElement: (tag: string) => (tag === 'a' ? anchor : input),
    body: { appendChild },
  });
  vi.stubGlobal('Blob', class {});
  class FakeUrl extends URL {
    static createObjectURL = createObjectURL;
    static revokeObjectURL = revokeObjectURL;
  }
  vi.stubGlobal('URL', FakeUrl);
  vi.stubGlobal('window', {
    setTimeout: (callback: () => void, ms: number) => setTimeout(callback, ms),
    clearTimeout: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
    addEventListener: (_event: string, callback: () => void) => {
      focus.current = callback;
    },
    removeEventListener: (_event: string, callback: () => void) => {
      if (focus.current === callback) focus.current = null;
    },
  });

  return {
    anchor,
    input,
    appendChild,
    createObjectURL,
    revokeObjectURL,
    get focus() {
      return focus.current;
    },
  } as FakeDom;
}

describe('backupIO (web)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('downloads a blob and revokes its URL', async () => {
    const dom = installWebDom();
    vi.useFakeTimers();
    const { saveBackupFile } = await import('../../src/utils/backupIO.web');

    expect(await saveBackupFile('{"app":"Listly"}')).toBe(ShareResult.SAVED);

    expect(dom.appendChild).toHaveBeenCalledWith(dom.anchor);
    expect(dom.anchor.download).toMatch(/^listly-backup-\d{4}-\d{2}-\d{2}\.json$/);
    expect(dom.anchor.click).toHaveBeenCalledTimes(1);
    expect(dom.anchor.remove).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1000);
    expect(dom.revokeObjectURL).toHaveBeenCalledWith('blob:listly');
  });

  it('rejects a picked backup above the size cap', async () => {
    const dom = installWebDom();
    const { pickBackupFile } = await import('../../src/utils/backupIO.web');

    const result = pickBackupFile();
    dom.input.files = [{ size: MAX_BACKUP_BYTES + 1 }];
    dom.input.onchange?.();

    await expect(result).rejects.toBeInstanceOf(BackupFileTooLargeError);
    expect(dom.input.remove).toHaveBeenCalled();
  });

  it('reads the selected backup text', async () => {
    const dom = installWebDom();
    class FakeFileReader {
      result: string | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      readAsText() {
        this.result = '{"ok":1}';
        this.onload?.();
      }
    }
    vi.stubGlobal('FileReader', FakeFileReader);
    const { pickBackupFile } = await import('../../src/utils/backupIO.web');

    const result = pickBackupFile();
    dom.input.files = [{ size: 10 }];
    dom.input.onchange?.();

    await expect(result).resolves.toBe('{"ok":1}');
    expect(dom.input.remove).toHaveBeenCalled();
  });

  it('does not treat window focus as a cancel while a slow file read is pending', async () => {
    const dom = installWebDom();
    vi.useFakeTimers();
    class SlowFileReader {
      static instance: SlowFileReader | null = null;
      result: string | null = null;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;

      constructor() {
        SlowFileReader.instance = this;
      }

      readAsText() {}
    }
    vi.stubGlobal('FileReader', SlowFileReader);
    const { pickBackupFile } = await import('../../src/utils/backupIO.web');

    const result = pickBackupFile();
    dom.focus?.();
    dom.input.files = [{ size: 10 }];
    dom.input.onchange?.();
    vi.advanceTimersByTime(400);

    let settled = false;
    void result.then(() => { settled = true; });
    await Promise.resolve();
    expect(settled).toBe(false);

    SlowFileReader.instance!.result = '{"slow":1}';
    SlowFileReader.instance!.onload?.();
    await expect(result).resolves.toBe('{"slow":1}');
  });

  it('treats a picker cancel (window focus) as null', async () => {
    const dom = installWebDom();
    vi.useFakeTimers();
    const { pickBackupFile } = await import('../../src/utils/backupIO.web');

    const result = pickBackupFile();
    dom.focus?.();
    vi.advanceTimersByTime(400);

    await expect(result).resolves.toBeNull();
    expect(dom.input.remove).toHaveBeenCalled();
  });
});
