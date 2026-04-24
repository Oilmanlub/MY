import React from 'react';
import { render } from '@testing-library/react-native';
import App from '../App';

// Mock the hooks used in App
jest.mock('../src/hooks/useIdentity', () => ({
  useIdentity: () => ({ deviceId: 'test-device' }),
}));

jest.mock('../src/hooks/useSocket', () => ({
  useSocket: () => ({
    status: 'Disconnected',
    isConnected: false,
    pairingCode: null,
  }),
}));

describe('App Component', () => {
  it('renders correctly and shows branding', () => {
    const { getByText } = render(<App />);
    
    expect(getByText('MYPHONESAAS')).toBeTruthy();
    expect(getByText('PRO MAX')).toBeTruthy();
  });

  it('shows the IP configuration input initially', () => {
    const { getByPlaceholderText } = render(<App />);
    
    expect(getByPlaceholderText('192.168.1.XX')).toBeTruthy();
  });
});
