import wol from 'wake_on_lan';

const WOL_PORT = parseInt(process.env.WOL_PORT || '9', 10);
const BROADCAST_ADDR = process.env.BROADCAST_ADDR || '255.255.255.255';

export interface WolResult {
  success: boolean;
  message: string;
}

/**
 * Send a Wake-on-LAN magic packet to the specified MAC address
 */
export function sendWolPacket(macAddress: string): Promise<WolResult> {
  return new Promise((resolve) => {
    const options = {
      address: BROADCAST_ADDR,
      port: WOL_PORT,
    };

    wol.wake(macAddress, options, (error: Error | null) => {
      if (error) {
        console.error(`WOL packet send failed for ${macAddress}:`, error);
        resolve({
          success: false,
          message: `Failed to send WOL packet: ${error.message}`,
        });
      } else {
        console.log(`WOL packet sent successfully to ${macAddress}`);
        resolve({
          success: true,
          message: `WOL packet sent to ${macAddress}`,
        });
      }
    });
  });
}

/**
 * Validate MAC address format
 */
export function isValidMacAddress(mac: string): boolean {
  const MAC_REGEX = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
  return MAC_REGEX.test(mac);
}

/**
 * Validate IP address format
 */
export function isValidIpAddress(ip: string): boolean {
  const IP_REGEX = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return IP_REGEX.test(ip);
}

/**
 * Normalize MAC address to uppercase with colons
 */
export function normalizeMacAddress(mac: string): string {
  return mac.toUpperCase().replace(/-/g, ':');
}
