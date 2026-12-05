import { UART_SERVICE, UART_WRITE } from './protocol';
import type { LightsTransport } from './transport';

// The slice of Web Bluetooth this file uses; the DOM typings do not ship it.
type WebCharacteristic = {
  properties?: { writeWithoutResponse?: boolean; write?: boolean };
  writeValueWithoutResponse?: (data: Uint8Array) => Promise<void>;
  writeValueWithResponse?: (data: Uint8Array) => Promise<void>;
};
type WebDevice = {
  id: string;
  name?: string;
  gatt?: {
    connect: () => Promise<{
      getPrimaryService: (uuid: string) => Promise<{
        getCharacteristic: (uuid: string) => Promise<WebCharacteristic>;
      }>;
    }>;
    disconnect: () => void;
  };
  addEventListener: (type: 'gattserverdisconnected', listener: () => void) => void;
  removeEventListener: (type: 'gattserverdisconnected', listener: () => void) => void;
};
type WebBluetooth = {
  getAvailability?: () => Promise<boolean>;
  requestDevice: (options: object) => Promise<WebDevice>;
};

const bluetooth = (): WebBluetooth | undefined =>
  typeof navigator === 'undefined'
    ? undefined
    : (navigator as unknown as { bluetooth?: WebBluetooth }).bluetooth;

const picked = new Map<string, WebDevice>();
let device: WebDevice | null = null;
let characteristic: WebCharacteristic | null = null;
let lostListener: (() => void) | null = null;

/**
 * Web Bluetooth (Chromium only). The browser shows its own chooser instead of a list, so a
 * "scan" reports the one board the climber picked there.
 */
export const transport: LightsTransport = {
  canReconnect: false,

  scan(onDevice, onProblem) {
    const api = bluetooth();
    if (!api) {
      onProblem('unsupported');
      return () => {};
    }
    let stopped = false;
    (async () => {
      if (api.getAvailability && !(await api.getAvailability())) {
        if (!stopped) onProblem('off');
        return;
      }
      if (stopped) return;
      try {
        const found = await api.requestDevice({
          // Match both standard "MoonBoard..." names and renamed/V3+ boxes advertising Nordic UART.
          filters: [
            { namePrefix: 'MoonBoard' },
            { namePrefix: 'Moonboard' },
            { services: [UART_SERVICE] },
          ],
          optionalServices: [UART_SERVICE],
        });
        picked.set(found.id, found);
        if (!stopped) {
          onDevice({ id: found.id, name: found.name ?? 'MoonBoard', matchedByName: true });
        }
      } catch (error) {
        // Closing the chooser is not a fault; a blocked permission is.
        const name = (error as { name?: string }).name;
        if (!stopped) {
          if (name === 'NotFoundError') onProblem('cancelled');
          else onProblem('denied');
        }
      }
    })();
    return () => {
      stopped = true;
    };
  },

  async connect(id, onLost) {
    const found = picked.get(id);
    if (!found?.gatt) throw new Error('failed');
    if (device && lostListener) {
      device.removeEventListener('gattserverdisconnected', lostListener);
      if (device !== found) device.gatt?.disconnect();
    }
    device = null;
    characteristic = null;
    lostListener = null;
    const server = await found.gatt.connect();
    const service = await server.getPrimaryService(UART_SERVICE);
    characteristic = await service.getCharacteristic(UART_WRITE);
    device = found;
    const listener = () => {
      if (device !== found) return;
      found.removeEventListener('gattserverdisconnected', listener);
      device = null;
      characteristic = null;
      lostListener = null;
      onLost();
    };
    lostListener = listener;
    found.addEventListener('gattserverdisconnected', listener);
  },

  async write(chunk) {
    if (!characteristic) throw new Error('not connected');
    const bytes = new TextEncoder().encode(chunk);
    const props = characteristic.properties;
    if (
      characteristic.writeValueWithoutResponse &&
      (!props || props.writeWithoutResponse || !props.write)
    ) {
      await characteristic.writeValueWithoutResponse(bytes);
    } else if (characteristic.writeValueWithResponse) {
      await characteristic.writeValueWithResponse(bytes);
    } else {
      throw new Error('not writable');
    }
  },

  async disconnect() {
    const current = device;
    if (current && lostListener)
      current.removeEventListener('gattserverdisconnected', lostListener);
    device = null;
    characteristic = null;
    current?.gatt?.disconnect();
  },
};
