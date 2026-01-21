import { useState, useEffect, useCallback } from 'react';
import { Device, CreateDeviceDto, UpdateDeviceDto } from '../types/device';
import * as api from '../api/client';

export function useDevices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDevices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.fetchDevices();
      setDevices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDevices();
  }, [loadDevices]);

  const addDevice = async (device: CreateDeviceDto): Promise<Device> => {
    const newDevice = await api.createDevice(device);
    setDevices(prev => [newDevice, ...prev]);
    return newDevice;
  };

  const editDevice = async (id: number, updates: UpdateDeviceDto): Promise<Device> => {
    const updated = await api.updateDevice(id, updates);
    setDevices(prev => prev.map(d => d.id === id ? updated : d));
    return updated;
  };

  const removeDevice = async (id: number): Promise<void> => {
    await api.deleteDevice(id);
    setDevices(prev => prev.filter(d => d.id !== id));
  };

  const wake = async (id: number): Promise<{ success: boolean; message: string }> => {
    return api.wakeDevice(id);
  };

  return {
    devices,
    loading,
    error,
    reload: loadDevices,
    addDevice,
    editDevice,
    removeDevice,
    wake,
  };
}
