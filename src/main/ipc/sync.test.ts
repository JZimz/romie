import { describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({
  ipcMain: { handle: vi.fn() },
  BrowserWindow: { getAllWindows: () => [] },
}));
vi.mock('electron-log/main', () => ({
  default: { scope: () => ({ debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() }) },
}));
vi.mock('../roms/romDatabase', () => ({ getDeviceProfile: vi.fn(), listRoms: vi.fn() }));
vi.mock('@main/db/queries', () => ({ devices: { list: vi.fn() } }));
vi.mock('../roms/romUtils', () => ({ crc32sum: vi.fn() }));

import { createSyncNotifier, filterRomsForSync } from './sync';
import type { DeviceProfile } from '@romie/device-profiles';
import type { Rom } from '@/types/rom';

const profile = {
  name: 'Test',
  systemMappings: { gb: { folderName: 'GB', supportedFormats: ['.gb'] } },
} as unknown as DeviceProfile;

function rom(id: string, tags: string[], volumeDisconnected = false): Rom {
  return {
    id,
    tags,
    system: 'gb',
    filename: `${id}.gb`,
    displayName: id,
    filePathExists: !volumeDisconnected,
    volumeDisconnected,
  } as Rom;
}

describe('filterRomsForSync', () => {
  it('only reports disconnected ROMs that are in the selected tags', () => {
    const notifier = createSyncNotifier();
    const roms = [
      rom('connected', ['handheld']),
      rom('offline-selected', ['handheld'], true),
      rom('offline-other-tag', ['other'], true),
      rom('offline-untagged', [], true),
    ];

    const toCopy = filterRomsForSync(roms, ['handheld'], profile, notifier);

    expect(toCopy.map(({ id }) => id)).toEqual(['connected']);
    expect(notifier.status.filesSkipped.map(({ rom, reason }) => [rom.id, reason])).toEqual([
      ['offline-selected', 'volume_unreachable'],
    ]);
    expect(notifier.status.filesProcessed).toBe(1);
  });
});
