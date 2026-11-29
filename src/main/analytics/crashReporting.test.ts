import fs from 'fs';
import os from 'os';
import path from 'path';
import Database from 'better-sqlite3';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const dbPath = vi.hoisted(() => ({ value: '' }));

vi.mock('electron-log/main', () => ({ default: { warn: vi.fn() } }));
vi.mock('@main/db', () => ({ getDatabasePath: () => dbPath.value }));

import { readCrashReportingEnabled } from './crashReporting';
import { crashReportingEnabledFromArgv, CRASH_REPORTING_ARG } from '@/sentry.config';

describe('readCrashReportingEnabled', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'romie-crash-'));
    dbPath.value = path.join(dir, 'romie.db');
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  function seed(value?: string) {
    const db = new Database(dbPath.value);
    db.exec('CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    if (value !== undefined) {
      db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run('crashReporting', value);
    }
    db.close();
  }

  it('defaults to enabled when there is no database yet', () => {
    expect(readCrashReportingEnabled()).toBe(true);
  });

  it('fails closed when the settings table is missing', () => {
    new Database(dbPath.value).close();
    expect(readCrashReportingEnabled()).toBe(false);
  });

  it('fails closed when the database is unreadable', () => {
    fs.writeFileSync(dbPath.value, 'not a sqlite database');
    expect(readCrashReportingEnabled()).toBe(false);
  });

  it('defaults to enabled when the setting has never been saved', () => {
    seed();
    expect(readCrashReportingEnabled()).toBe(true);
  });

  it('respects an opt-out', () => {
    seed('false');
    expect(readCrashReportingEnabled()).toBe(false);
  });

  it('respects an opt-in', () => {
    seed('true');
    expect(readCrashReportingEnabled()).toBe(true);
  });
});

describe('crashReportingEnabledFromArgv', () => {
  it('is only enabled when the main process says so', () => {
    expect(crashReportingEnabledFromArgv([`${CRASH_REPORTING_ARG}=on`])).toBe(true);
    expect(crashReportingEnabledFromArgv([`${CRASH_REPORTING_ARG}=off`])).toBe(false);
    expect(crashReportingEnabledFromArgv([])).toBe(false);
  });
});
