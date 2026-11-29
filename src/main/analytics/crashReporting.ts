import fs from 'fs';
import Database from 'better-sqlite3';
import log from 'electron-log/main';
import { getDatabasePath } from '@main/db';

import { CRASH_REPORTING_SETTING_KEY } from '@/sentry.config';

/**
 * Reads the crash reporting preference straight from the settings table.
 *
 * This runs before Sentry's init(), which has to happen before the app is
 * ready, so it can't wait on initializeDatabase().
 *
 * Defaults to enabled only when we know the user hasn't opted out: there's no
 * database yet (fresh install) or the setting was never saved. If the read
 * fails we can't know their choice, so we fail closed and leave it off.
 */
export function readCrashReportingEnabled(): boolean {
  const dbPath = getDatabasePath();
  if (!fs.existsSync(dbPath)) return true;

  let sqlite: Database.Database | null = null;
  try {
    sqlite = new Database(dbPath, { readonly: true, fileMustExist: true });
    const row = sqlite
      .prepare('SELECT value FROM settings WHERE key = ?')
      .get(CRASH_REPORTING_SETTING_KEY) as { value: string } | undefined;

    return row?.value !== 'false';
  } catch (error) {
    log.warn('[ANALYTICS] Could not read crash reporting setting, disabling for this run:', error);
    return false;
  } finally {
    sqlite?.close();
  }
}
