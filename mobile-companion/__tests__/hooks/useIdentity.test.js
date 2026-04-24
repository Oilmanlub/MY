import { renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIdentity } from '../../src/hooks/useIdentity';

describe('useIdentity hook', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('generates a new deviceId if none exists in storage', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);

    const { result } = renderHook(() => useIdentity());

    await waitFor(() => {
      expect(result.current.deviceId).toBeDefined();
      expect(result.current.deviceId.length).toBeGreaterThan(0);
    });

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      'phonesaas_deviceId',
      result.current.deviceId
    );
  });

  it('retrieves an existing deviceId from storage', async () => {
    const existingId = 'test-device-id-123';
    AsyncStorage.getItem.mockResolvedValue(existingId);

    const { result } = renderHook(() => useIdentity());

    await waitFor(() => {
      expect(result.current.deviceId).toBe(existingId);
    });

    expect(AsyncStorage.setItem).not.toHaveBeenCalled();
  });
});
