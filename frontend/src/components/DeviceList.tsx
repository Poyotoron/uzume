import { Device } from '../types/device';
import { DeviceCard } from './DeviceCard';

interface DeviceListProps {
  devices: Device[];
  loading: boolean;
  error: string | null;
  onWake: (id: number) => Promise<{ success: boolean; message: string }>;
  onEdit: (device: Device) => void;
  onDelete: (id: number) => void;
}

export function DeviceList({ devices, loading, error, onWake, onEdit, onDelete }: DeviceListProps) {
  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin text-4xl">⏳</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-2">エラーが発生しました</p>
        <p className="text-gray-600">{error}</p>
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg shadow">
        <p className="text-gray-500 text-lg mb-2">登録されているデバイスがありません</p>
        <p className="text-gray-400">「+ デバイス追加」ボタンからデバイスを登録してください</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {devices.map((device) => (
        <DeviceCard
          key={device.id}
          device={device}
          onWake={onWake}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
