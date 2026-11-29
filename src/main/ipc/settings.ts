import { ipcMain } from 'electron';
import { addRetroAchievementsConfig } from '@main/roms/romDatabase';
import { settings, integrations } from '@main/db/queries';
import { getUserProfile, getGameInfoAndUserProgress } from '@main/retroachievements';
import { AppSettings, RetroAchievementsConfig } from '@/types/settings';
import { CRASH_REPORTING_SETTING_KEY } from '@/sentry.config';

function parseSystemOrder(raw: string | undefined): AppSettings['systemOrder'] {
  if (!raw) return undefined;
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) && value.every((v) => typeof v === 'string')
      ? (value as AppSettings['systemOrder'])
      : undefined;
  } catch {
    return undefined;
  }
}

function getUiSettings() {
  const all = settings.getAll();

  return {
    theme: (all.theme as AppSettings['theme']) || 'system',
    systemOrder: parseSystemOrder(all.systemOrder),
    crashReporting: all[CRASH_REPORTING_SETTING_KEY] !== 'false',
  };
}

export function registerSettingsIpc() {
  ipcMain.handle('settings:get', getUiSettings);
  ipcMain.handle('settings:update', (_, update: Partial<AppSettings>) => {
    const next: Partial<Record<keyof AppSettings, string>> = {};
    if (update.theme) next.theme = update.theme;
    if (update.systemOrder) next.systemOrder = JSON.stringify(update.systemOrder);
    if (typeof update.crashReporting === 'boolean') {
      next[CRASH_REPORTING_SETTING_KEY] = String(update.crashReporting);
    }
    settings.setMany(next);

    return getUiSettings();
  });

  // TODO: Move to own ipc file.
  // RetroAchievements integration
  ipcMain.handle('ra:setConfig', (_, config: RetroAchievementsConfig) =>
    addRetroAchievementsConfig(config)
  );
  ipcMain.handle('ra:getConfig', (_) => integrations.getRetroAchievements());
  ipcMain.handle('ra:removeConfig', (_) => integrations.removeRetroAchievements());
  ipcMain.handle('ra:getUserProfile', () => getUserProfile());
  ipcMain.handle('ra:getGameInfoAndUserProgress', (_, romHash: string) =>
    getGameInfoAndUserProgress(romHash)
  );
}
