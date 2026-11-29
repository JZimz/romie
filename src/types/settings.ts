import type { SystemCode } from '@/types/system';

export type AppTheme = 'light' | 'dark' | 'system';

export interface WindowBounds {
  x?: number;
  y?: number;
  width: number;
  height: number;
}

export interface WindowState {
  bounds: WindowBounds;
  isMaximized: boolean;
}

export interface AppSettings {
  theme: AppTheme;
  windowState?: WindowState;
  systemOrder?: SystemCode[];
  /** Send crash and error reports to Sentry. Defaults to on; takes effect after restart. */
  crashReporting?: boolean;
}

export interface RetroAchievementsConfig {
  username: string;
  apiKey: string;
}

export interface AppIntegrations {
  retroachievements: RetroAchievementsConfig;
}
