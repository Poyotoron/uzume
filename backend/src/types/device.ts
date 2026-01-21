export interface Device {
  id: number;
  name: string;
  ip_address: string | null;
  mac_address: string;
  created_at: string;
  updated_at: string;
}

export interface CreateDeviceDto {
  name: string;
  ip_address?: string;
  mac_address: string;
}

export interface UpdateDeviceDto {
  name?: string;
  ip_address?: string;
  mac_address?: string;
}

export interface WolLog {
  id: number;
  device_id: number;
  sent_at: string;
  success: boolean;
}
