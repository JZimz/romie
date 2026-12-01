import { safeStorage } from 'electron';
import logger from 'electron-log/main';
import { settingsQueries } from './settings';
import type { RetroAchievementsConfig } from '@/types/settings';

const log = logger.scope('db:integrations');

const RA_USERNAME_KEY = 'integration.retroachievements.username';
const RA_API_KEY = 'integration.retroachievements.apiKey';

export const integrationsQueries = {
  async getRetroAchievements(): Promise<RetroAchievementsConfig | null> {
    const username = settingsQueries.get(RA_USERNAME_KEY);
    const storedApiKey = settingsQueries.get(RA_API_KEY);

    if (!username || !storedApiKey) {
      return null;
    }

    if (!(await safeStorage.isAsyncEncryptionAvailable())) {
      log.warn('Secure storage not available, cannot decrypt RetroAchievements API key');
      return null;
    }

    try {
      // Keys saved with the old sync `encryptString()` decrypt fine here.
      const { result: apiKey, shouldReEncrypt } = await safeStorage.decryptStringAsync(
        Buffer.from(storedApiKey, 'base64')
      );

      if (shouldReEncrypt) {
        await reEncryptApiKey(apiKey);
      }

      return { username, apiKey };
    } catch (error) {
      log.error('Failed to decrypt RetroAchievements API key:', error);
      return null;
    }
  },

  /**
   * Saves the RetroAchievements credentials. The API key is never stored in
   * plain text: this throws if the OS secure storage isn't available.
   */
  async setRetroAchievements(config: RetroAchievementsConfig) {
    const { username, apiKey } = config;

    if (!(await isSecureStorageAvailable())) {
      log.error('Secure storage not available on this system');
      throw new Error(
        'Secure storage is not available. Please ensure your system supports encryption.'
      );
    }

    await storeApiKey(apiKey);
    settingsQueries.set(RA_USERNAME_KEY, username);
  },

  removeRetroAchievements() {
    settingsQueries.remove(RA_USERNAME_KEY);
    settingsQueries.remove(RA_API_KEY);
  },
};

/**
 * Unlike the old sync `isEncryptionAvailable()`, the async check reports true
 * on Linux's `basic_text` backend, which encrypts with a hard-coded password.
 * That's no better than plain text, so treat it as unavailable.
 */
async function isSecureStorageAvailable() {
  if (!(await safeStorage.isAsyncEncryptionAvailable())) return false;
  return process.platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text';
}

/**
 * The OS key was rotated or upgraded, so store the key again under the new one.
 * The old ciphertext still decrypts, so a failure here is logged and retried on
 * the next load rather than treated as a disconnect.
 */
async function reEncryptApiKey(apiKey: string) {
  try {
    await storeApiKey(apiKey);
    log.info('Re-encrypted RetroAchievements API key');
  } catch (error) {
    log.warn('Failed to re-encrypt RetroAchievements API key:', error);
  }
}

async function storeApiKey(apiKey: string) {
  const encrypted = await safeStorage.encryptStringAsync(apiKey);
  settingsQueries.set(RA_API_KEY, encrypted.toString('base64'));
}
