import { useState } from 'react';
import { Device } from '../types/device';

interface DeviceCardProps {
  device: Device;
  onWake: (id: number) => Promise<{ success: boolean; message: string }>;
  onEdit: (device: Device) => void;
  onDelete: (id: number) => void;
}

export function DeviceCard({ device, onWake, onEdit, onDelete }: DeviceCardProps) {
  const [isWaking, setIsWaking] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleWake = async () => {
    setIsWaking(true);
    try {
      await onWake(device.id);
    } finally {
      setIsWaking(false);
    }
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDelete(device.id);
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-5 hover:shadow-lg transition-shadow">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🖥️</span>
            <h3 className="text-lg font-semibold text-gray-800">{device.name}</h3>
          </div>
        </div>

        <div className="space-y-1 text-sm text-gray-600 mb-4">
          <p>
            <span className="font-medium">IP:</span>{' '}
            {device.ip_address || <span className="text-gray-400">未設定</span>}
          </p>
          <p>
            <span className="font-medium">MAC:</span> {device.mac_address}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleWake}
            disabled={isWaking}
            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 transition-colors"
          >
            {isWaking ? (
              <>
                <span className="animate-spin">⚡</span>
                <span>送信中...</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>起動</span>
              </>
            )}
          </button>

          <button
            onClick={() => onEdit(device)}
            className="px-3 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            title="編集"
          >
            ✏️
          </button>

          <button
            onClick={handleDelete}
            className="px-3 py-2 text-red-700 bg-red-100 rounded-lg hover:bg-red-200 transition-colors"
            title="削除"
          >
            🗑️
          </button>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold mb-2">デバイスを削除</h3>
            <p className="text-gray-600 mb-4">
              「{device.name}」を削除してもよろしいですか？
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                キャンセル
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                削除する
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
