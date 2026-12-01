import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';

vi.mock('electron-log/main', () => ({ default: { scope: () => ({ info: vi.fn() }) } }));
vi.mock('@/main/db/queries', () => ({ roms: { list: () => [] } }));

import { getVolumeRoot, isUnmountedMountPoint } from './romValidation';

describe('getVolumeRoot', () => {
  describe('macOS', () => {
    it('returns the volume root for /Volumes paths', () => {
      expect(getVolumeRoot('/Volumes/NAS/Roms/SNES/game.sfc', 'darwin')).toBe('/Volumes/NAS');
      expect(getVolumeRoot('/Volumes/USB Drive/roms/game.rom', 'darwin')).toBe(
        '/Volumes/USB Drive'
      );
    });

    it('returns null for local paths', () => {
      expect(getVolumeRoot('/Users/jrs/retro/Roms/N64/game.z64', 'darwin')).toBeNull();
    });
  });

  describe('Linux', () => {
    it('returns the volume root for /mnt paths', () => {
      expect(getVolumeRoot('/mnt/storage/roms/game.rom', 'linux')).toBe('/mnt/storage');
    });

    it('returns the volume root for /run/media paths', () => {
      expect(getVolumeRoot('/run/media/jrs/USB/roms/game.rom', 'linux')).toBe('/run/media/jrs/USB');
    });

    it('returns the volume root for /media paths', () => {
      expect(getVolumeRoot('/media/jrs/USB/roms/game.rom', 'linux')).toBe('/media/jrs/USB');
    });

    it('returns null for unsupported mount locations', () => {
      expect(getVolumeRoot('/srv/roms/game.rom', 'linux')).toBeNull();
      expect(getVolumeRoot('/home/jrs/media/USB/game.rom', 'linux')).toBeNull();
    });
  });

  describe('Windows', () => {
    it('returns the drive root for any drive letter', () => {
      expect(getVolumeRoot('C:\\roms\\game.rom', 'win32')).toBe('C:\\');
      expect(getVolumeRoot('D:\\roms\\game.rom', 'win32')).toBe('D:\\');
      expect(getVolumeRoot('F:\\roms\\game.rom', 'win32')).toBe('F:\\');
    });
  });
});

describe('isUnmountedMountPoint', () => {
  let dir: string;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'romie-mount-'));
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it('flags an empty folder left behind on the parent filesystem', async () => {
    await expect(isUnmountedMountPoint(dir)).resolves.toBe(true);
  });

  it('does not flag a plain folder that has files in it', async () => {
    fs.writeFileSync(path.join(dir, 'game.gb'), '');
    await expect(isUnmountedMountPoint(dir)).resolves.toBe(false);
  });

  it('does not flag a folder that does not exist', async () => {
    await expect(isUnmountedMountPoint(path.join(dir, 'missing'))).resolves.toBe(false);
  });
});
