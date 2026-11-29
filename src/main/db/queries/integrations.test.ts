import { beforeEach, describe, expect, it, vi } from 'vitest';

let store: Record<string, string> = {};

vi.mock('./settings', () => ({
  settingsQueries: {
    get: (key: string) => store[key] ?? null,
    set: (key: string, value: string) => void (store[key] = value),
    remove: (key: string) => void Reflect.deleteProperty(store, key),
  },
}));

// Stand-in for the OS keychain: "encrypts" by prefixing, so a key written by
// the old sync API and one written by the async API share the same format,
// just like Electron's real implementation.
const safeStorage = vi.hoisted(() => ({
  isAsyncEncryptionAvailable: vi.fn(),
  getSelectedStorageBackend: vi.fn(),
  encryptStringAsync: vi.fn(),
  decryptStringAsync: vi.fn(),
}));

vi.mock('electron', () => ({ safeStorage }));
vi.mock('electron-log/main', () => ({
  default: { scope: () => ({ info: vi.fn(), warn: vi.fn(), error: vi.fn() }) },
}));

import { integrationsQueries } from './integrations';

const USERNAME_KEY = 'integration.retroachievements.username';
const API_KEY = 'integration.retroachievements.apiKey';

const fakeEncrypt = (text: string) => Buffer.from(`enc:${text}`);
const fakeDecrypt = (buf: Buffer) => {
  const text = buf.toString();
  if (!text.startsWith('enc:')) throw new Error('bad ciphertext');
  return text.slice('enc:'.length);
};

beforeEach(() => {
  store = {};
  vi.clearAllMocks();
  safeStorage.isAsyncEncryptionAvailable.mockResolvedValue(true);
  safeStorage.getSelectedStorageBackend.mockReturnValue('gnome_libsecret');
  safeStorage.encryptStringAsync.mockImplementation(async (t: string) => fakeEncrypt(t));
  safeStorage.decryptStringAsync.mockImplementation(async (b: Buffer) => ({
    result: fakeDecrypt(b),
    shouldReEncrypt: false,
  }));
});

describe('integrationsQueries RetroAchievements', () => {
  it('loads a key saved by the previous (sync encryptString) build', async () => {
    // What the old setRetroAchievements() wrote: base64 of encryptString().
    store[USERNAME_KEY] = 'player1';
    store[API_KEY] = fakeEncrypt('legacy-api-key').toString('base64');

    await expect(integrationsQueries.getRetroAchievements()).resolves.toEqual({
      username: 'player1',
      apiKey: 'legacy-api-key',
    });
    expect(safeStorage.encryptStringAsync).not.toHaveBeenCalled();
  });

  it('round-trips a key through set and get', async () => {
    await integrationsQueries.setRetroAchievements({ username: 'player1', apiKey: 'new-key-123' });

    expect(store[API_KEY]).not.toContain('new-key-123');
    await expect(integrationsQueries.getRetroAchievements()).resolves.toEqual({
      username: 'player1',
      apiKey: 'new-key-123',
    });
  });

  it('re-encrypts and saves the key when Electron asks for it', async () => {
    store[USERNAME_KEY] = 'player1';
    store[API_KEY] = fakeEncrypt('rotated-key').toString('base64');
    safeStorage.decryptStringAsync.mockResolvedValueOnce({
      result: 'rotated-key',
      shouldReEncrypt: true,
    });
    safeStorage.encryptStringAsync.mockResolvedValueOnce(Buffer.from('enc:rotated-key-v2'));

    await expect(integrationsQueries.getRetroAchievements()).resolves.toEqual({
      username: 'player1',
      apiKey: 'rotated-key',
    });
    expect(store[API_KEY]).toBe(Buffer.from('enc:rotated-key-v2').toString('base64'));
  });

  it('refuses to save when secure storage is unavailable, never storing plaintext', async () => {
    safeStorage.isAsyncEncryptionAvailable.mockResolvedValue(false);

    await expect(
      integrationsQueries.setRetroAchievements({ username: 'player1', apiKey: 'secret-key' })
    ).rejects.toThrow(/Secure storage is not available/);
    expect(store).toEqual({});
  });

  it("refuses to save on Linux's basic_text backend (hard-coded password)", async () => {
    const platform = Object.getOwnPropertyDescriptor(process, 'platform')!;
    Object.defineProperty(process, 'platform', { value: 'linux' });
    safeStorage.getSelectedStorageBackend.mockReturnValue('basic_text');

    try {
      await expect(
        integrationsQueries.setRetroAchievements({ username: 'player1', apiKey: 'secret-key' })
      ).rejects.toThrow(/Secure storage is not available/);
      expect(store).toEqual({});
    } finally {
      Object.defineProperty(process, 'platform', platform);
    }
  });

  it('still returns the key when re-encrypting it fails', async () => {
    store[USERNAME_KEY] = 'player1';
    store[API_KEY] = fakeEncrypt('rotated-key').toString('base64');
    safeStorage.decryptStringAsync.mockResolvedValueOnce({
      result: 'rotated-key',
      shouldReEncrypt: true,
    });
    safeStorage.encryptStringAsync.mockRejectedValueOnce(new Error('keychain locked'));

    await expect(integrationsQueries.getRetroAchievements()).resolves.toEqual({
      username: 'player1',
      apiKey: 'rotated-key',
    });
    expect(store[API_KEY]).toBe(fakeEncrypt('rotated-key').toString('base64'));
  });

  it('returns null when nothing is saved', async () => {
    await expect(integrationsQueries.getRetroAchievements()).resolves.toBeNull();
  });

  it('returns null when the stored key cannot be decrypted', async () => {
    store[USERNAME_KEY] = 'player1';
    store[API_KEY] = Buffer.from('garbage').toString('base64');

    await expect(integrationsQueries.getRetroAchievements()).resolves.toBeNull();
  });

  it('clears both values on disconnect', async () => {
    await integrationsQueries.setRetroAchievements({ username: 'player1', apiKey: 'new-key-123' });
    integrationsQueries.removeRetroAchievements();

    expect(store).toEqual({});
  });
});
