import { renderHook, waitFor } from '@testing-library/react-native';
import io from 'socket.io-client';
import * as IntentLauncher from 'expo-intent-launcher';
import { useSocket } from '../../src/hooks/useSocket';

describe('useSocket hook', () => {
    const deviceId = 'test-device';
    const serverIp = '192.168.1.1';

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('initializes socket with correct URL', () => {
        renderHook(() => useSocket(serverIp, deviceId));

        expect(io).toHaveBeenCalledWith(`http://${serverIp}:5000`);
    });

    it('registers device on connect', async () => {
        const mockSocket = io();
        renderHook(() => useSocket(serverIp, deviceId));

        // Get the connect callback
        const onArgs = mockSocket.on.mock.calls.find(call => call[0] === 'connect');
        const connectCallback = onArgs[1];
        
        connectCallback();

        expect(mockSocket.emit).toHaveBeenCalledWith('register-device', expect.objectContaining({
            deviceId
        }));
    });

    it('triggers IntentLauncher on force-dial event', async () => {
        const mockSocket = io();
        renderHook(() => useSocket(serverIp, deviceId));

        // Get the force-dial callback
        const onArgs = mockSocket.on.mock.calls.find(call => call[0] === 'force-dial');
        const dialCallback = onArgs[1];
        
        dialCallback({ phoneNumber: '1234567890' });

        expect(IntentLauncher.startActivityAsync).toHaveBeenCalledWith(
            IntentLauncher.ActivityAction.ACTION_DIAL,
            { data: 'tel:1234567890' }
        );
    });
});
