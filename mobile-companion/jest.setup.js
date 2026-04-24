import '@testing-library/jest-native/extend-expect';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}));

// Mock Socket.io-client
jest.mock('socket.io-client', () => {
  const mSocket = {
    on: jest.fn(),
    off: jest.fn(),
    emit: jest.fn(),
    disconnect: jest.fn(),
  };
  return jest.fn(() => mSocket);
});

// Mock Expo IntentLauncher
jest.mock('expo-intent-launcher', () => ({
  startActivityAsync: jest.fn(),
  ActivityAction: {
    ACTION_DIAL: 'android.intent.action.DIAL',
  },
}));

// Mock Expo Constants
jest.mock('expo-constants', () => ({
  manifest: {
    name: 'mobile-companion',
  },
}));

// Mock Zeroconf
jest.mock('react-native-zeroconf', () => {
    return jest.fn().mockImplementation(() => ({
        on: jest.fn(),
        off: jest.fn(),
        stop: jest.fn(),
        scan: jest.fn(),
        removeAllListeners: jest.fn(),
    }));
});
