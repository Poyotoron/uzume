import { useState } from 'react';
import { useDevices } from './hooks/useDevices';
import { DeviceList } from './components/DeviceList';
import { DeviceForm } from './components/DeviceForm';
import { Toast, ToastType } from './components/Toast';
import { UpdateButton } from './components/UpdateButton';
import { Device, CreateDeviceDto } from './types/device';

interface ToastState {
  message: string;
  type: ToastType;
}

function App() {
  const { devices, loading, error, addDevice, editDevice, removeDevice, wake } = useDevices();
  const [showForm, setShowForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = (message: string, type: ToastType) => {
    setToast({ message, type });
  };

  const handleAddClick = () => {
    setEditingDevice(null);
    setShowForm(true);
  };

  const handleEditClick = (device: Device) => {
    setEditingDevice(device);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingDevice(null);
  };

  const handleSubmit = async (data: CreateDeviceDto) => {
    setIsSubmitting(true);
    try {
      if (editingDevice) {
        await editDevice(editingDevice.id, data);
        showToast('デバイスを更新しました', 'info');
      } else {
        await addDevice(data);
        showToast('デバイスを登録しました', 'info');
      }
      handleCloseForm();
    } catch (err) {
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await removeDevice(id);
      showToast('デバイスを削除しました', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '削除に失敗しました', 'error');
    }
  };

  const handleWake = async (id: number) => {
    try {
      const result = await wake(id);
      if (result.success) {
        showToast('WOLパケットを送信しました', 'success');
      } else {
        showToast(result.message || '送信に失敗しました', 'error');
      }
      return result;
    } catch (err) {
      const message = err instanceof Error ? err.message : '送信に失敗しました';
      showToast(message, 'error');
      return { success: false, message };
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gradient-to-r from-red-600 to-red-700 text-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <span>⛩️</span>
              <span>Uzume</span>
            </h1>
            <div className="flex items-center gap-3">
              <UpdateButton onMessage={showToast} />
              <button
                onClick={handleAddClick}
                className="px-4 py-2 bg-white text-red-600 rounded-lg font-medium hover:bg-red-50 transition-colors"
              >
                + デバイス追加
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <DeviceList
          devices={devices}
          loading={loading}
          error={error}
          onWake={handleWake}
          onEdit={handleEditClick}
          onDelete={handleDelete}
        />
      </main>

      {showForm && (
        <DeviceForm
          device={editingDevice || undefined}
          onSubmit={handleSubmit}
          onCancel={handleCloseForm}
          isSubmitting={isSubmitting}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

export default App;
