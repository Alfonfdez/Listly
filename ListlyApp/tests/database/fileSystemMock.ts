import { vi } from 'vitest';

const { MockFile, MockDirectory } = vi.hoisted(() => {
  class MockFile {
    uri: string;
    constructor(uri: string) {
      this.uri = uri;
    }
    get exists(): boolean {
      return false;
    }
    get size(): number {
      return 0;
    }
    get name(): string {
      return this.uri.split('/').pop() ?? '';
    }
    delete(): void {}
    async copy(): Promise<void> {}
    async base64(): Promise<string> {
      return '';
    }
    write(): void {}
  }
  class MockDirectory {
    list(): MockFile[] {
      return [];
    }
  }
  return { MockFile, MockDirectory };
});

vi.mock('expo-file-system', () => ({
  File: MockFile,
  Directory: MockDirectory,
  Paths: { document: { uri: 'file:///' } },
}));
