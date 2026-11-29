import log from 'electron-log/renderer';
import { defineStore } from 'pinia';
import type { Device } from '@/types/device';
import { DeviceProfile } from '@romie/device-profiles';

interface DeviceState {
  devices: Device[];
  profiles: DeviceProfile[];
  loading: boolean;
  error: string | null;
}

export const useDeviceStore = defineStore('devices', {
  state: (): DeviceState => ({
    devices: [],
    profiles: [],
    loading: false,
    error: null,
  }),

  actions: {
    async loadDeviceById(id: string): Promise<Device | null> {
      const findDevice = (d: Device) => d.id === id;
      const cachedDevice = this.devices.find(findDevice);
      if (cachedDevice) return cachedDevice;

      // TODO: Implement device specific loading logic. The total number of devices
      // is limited so the impact of fetching everything to find one should be small.
      try {
        this.loading = true;
        await this.loadDevices();

        return this.devices.find(findDevice) || null;
      } catch (error) {
        log.error('Failed to load device by ID:', error);
      } finally {
        this.loading = false;
      }

      return null;
    },
    async loadDevices() {
      try {
        this.loading = true;
        this.devices = await window.device.list();
      } catch (error) {
        log.error('Failed to load devices:', error);
      } finally {
        this.loading = false;
      }
    },
    async loadDeviceProfiles(): Promise<void> {
      try {
        this.loading = true;
        this.profiles = await window.device.listProfiles();
      } catch (error) {
        log.error('Failed to load device profiles:', error);
      } finally {
        this.loading = false;
      }
    },
    async removeDevice(id: string) {
      const result = await window.device.remove(id);
      if (result.success) {
        this.devices = this.devices.filter((d) => d.id !== id);
      }
      return result;
    },
  },
});
