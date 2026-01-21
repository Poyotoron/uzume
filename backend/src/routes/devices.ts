import { Router, Request, Response } from 'express';
import {
  getAllDevices,
  getDeviceById,
  getDeviceByMac,
  createDevice,
  updateDevice,
  deleteDevice,
  createWolLog,
  getWolLogsByDevice,
} from '../services/database';
import {
  sendWolPacket,
  isValidMacAddress,
  isValidIpAddress,
  normalizeMacAddress,
} from '../services/wol';
import { CreateDeviceDto, UpdateDeviceDto } from '../types/device';

const router = Router();

// GET /api/devices - Get all devices
router.get('/', (_req: Request, res: Response) => {
  try {
    const devices = getAllDevices();
    res.json({ devices });
  } catch (error) {
    console.error('Error fetching devices:', error);
    res.status(500).json({ error: 'Failed to fetch devices' });
  }
});

// GET /api/devices/:id - Get device by ID
router.get('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid device ID' });
    }

    const device = getDeviceById(id);
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json(device);
  } catch (error) {
    console.error('Error fetching device:', error);
    res.status(500).json({ error: 'Failed to fetch device' });
  }
});

// POST /api/devices - Create a new device
router.post('/', (req: Request, res: Response) => {
  try {
    const { name, ip_address, mac_address } = req.body as CreateDeviceDto;

    // Validate required fields
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Device name is required' });
    }

    if (name.trim().length > 50) {
      return res.status(400).json({ error: 'Device name must be 50 characters or less' });
    }

    if (!mac_address) {
      return res.status(400).json({ error: 'MAC address is required' });
    }

    if (!isValidMacAddress(mac_address)) {
      return res.status(400).json({ error: 'Invalid MAC address format (e.g., AA:BB:CC:DD:EE:FF)' });
    }

    if (ip_address && !isValidIpAddress(ip_address)) {
      return res.status(400).json({ error: 'Invalid IP address format' });
    }

    // Check for duplicate MAC address
    const normalizedMac = normalizeMacAddress(mac_address);
    const existingDevice = getDeviceByMac(normalizedMac);
    if (existingDevice) {
      return res.status(400).json({ error: 'A device with this MAC address already exists' });
    }

    const device = createDevice({
      name: name.trim(),
      ip_address: ip_address || undefined,
      mac_address: normalizedMac,
    });

    res.status(201).json(device);
  } catch (error) {
    console.error('Error creating device:', error);
    res.status(500).json({ error: 'Failed to create device' });
  }
});

// PUT /api/devices/:id - Update a device
router.put('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid device ID' });
    }

    const existingDevice = getDeviceById(id);
    if (!existingDevice) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const { name, ip_address, mac_address } = req.body as UpdateDeviceDto;

    // Validate fields if provided
    if (name !== undefined && name.trim().length === 0) {
      return res.status(400).json({ error: 'Device name cannot be empty' });
    }

    if (name && name.trim().length > 50) {
      return res.status(400).json({ error: 'Device name must be 50 characters or less' });
    }

    if (mac_address && !isValidMacAddress(mac_address)) {
      return res.status(400).json({ error: 'Invalid MAC address format (e.g., AA:BB:CC:DD:EE:FF)' });
    }

    if (ip_address && !isValidIpAddress(ip_address)) {
      return res.status(400).json({ error: 'Invalid IP address format' });
    }

    // Check for duplicate MAC address if updating
    if (mac_address) {
      const normalizedMac = normalizeMacAddress(mac_address);
      const duplicateDevice = getDeviceByMac(normalizedMac);
      if (duplicateDevice && duplicateDevice.id !== id) {
        return res.status(400).json({ error: 'A device with this MAC address already exists' });
      }
    }

    const updateData: UpdateDeviceDto = {};
    if (name !== undefined) updateData.name = name;
    if (ip_address !== undefined) updateData.ip_address = ip_address;
    if (mac_address !== undefined) updateData.mac_address = normalizeMacAddress(mac_address);

    const device = updateDevice(id, updateData);
    res.json(device);
  } catch (error) {
    console.error('Error updating device:', error);
    res.status(500).json({ error: 'Failed to update device' });
  }
});

// DELETE /api/devices/:id - Delete a device
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid device ID' });
    }

    const deleted = deleteDevice(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting device:', error);
    res.status(500).json({ error: 'Failed to delete device' });
  }
});

// POST /api/devices/:id/wake - Send WOL packet
router.post('/:id/wake', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid device ID' });
    }

    const device = getDeviceById(id);
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const result = await sendWolPacket(device.mac_address);

    // Log the WOL attempt
    createWolLog(id, result.success);

    if (result.success) {
      res.json({
        success: true,
        message: `WOL packet sent to ${device.mac_address}`,
      });
    } else {
      res.status(500).json({
        success: false,
        message: result.message,
      });
    }
  } catch (error) {
    console.error('Error sending WOL packet:', error);
    res.status(500).json({ error: 'Failed to send WOL packet' });
  }
});

// GET /api/devices/:id/logs - Get WOL logs for a device
router.get('/:id/logs', (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({ error: 'Invalid device ID' });
    }

    const device = getDeviceById(id);
    if (!device) {
      return res.status(404).json({ error: 'Device not found' });
    }

    const limit = parseInt(req.query.limit as string, 10) || 10;
    const logs = getWolLogsByDevice(id, limit);

    res.json({ logs });
  } catch (error) {
    console.error('Error fetching WOL logs:', error);
    res.status(500).json({ error: 'Failed to fetch WOL logs' });
  }
});

export default router;
