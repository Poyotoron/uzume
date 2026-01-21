import { Device, CreateDeviceDto, UpdateDeviceDto, WakeResult } from '../types/device';

const API_BASE = '/api';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP error ${response.status}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json();
}

export async function fetchDevices(): Promise<Device[]> {
  const response = await fetch(`${API_BASE}/devices`);
  const data = await handleResponse<{ devices: Device[] }>(response);
  return data.devices;
}

export async function fetchDevice(id: number): Promise<Device> {
  const response = await fetch(`${API_BASE}/devices/${id}`);
  return handleResponse<Device>(response);
}

export async function createDevice(device: CreateDeviceDto): Promise<Device> {
  const response = await fetch(`${API_BASE}/devices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(device),
  });
  return handleResponse<Device>(response);
}

export async function updateDevice(id: number, device: UpdateDeviceDto): Promise<Device> {
  const response = await fetch(`${API_BASE}/devices/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(device),
  });
  return handleResponse<Device>(response);
}

export async function deleteDevice(id: number): Promise<void> {
  const response = await fetch(`${API_BASE}/devices/${id}`, {
    method: 'DELETE',
  });
  return handleResponse<void>(response);
}

export async function wakeDevice(id: number): Promise<WakeResult> {
  const response = await fetch(`${API_BASE}/devices/${id}/wake`, {
    method: 'POST',
  });
  return handleResponse<WakeResult>(response);
}

// Deploy API
export interface GitStatus {
  currentCommit: string;
  branch: string;
  hasUpdates: boolean;
  remoteCommit?: string;
}

export interface DeployResult {
  success: boolean;
  message: string;
  output?: string;
  error?: string;
}

export async function fetchGitStatus(): Promise<GitStatus> {
  const response = await fetch(`${API_BASE}/deploy/status`);
  return handleResponse<GitStatus>(response);
}

export async function triggerDeploy(): Promise<DeployResult> {
  const response = await fetch(`${API_BASE}/deploy/update`, {
    method: 'POST',
  });
  return handleResponse<DeployResult>(response);
}
