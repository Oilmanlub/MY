import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Platform, Alert, Linking } from 'react-native';
import * as IntentLauncher from 'expo-intent-launcher';

export function useSocket(discoveredIp, manualServerIp, deviceId, token, name) {
    const [status, setStatus] = useState('Disconnected');
    const [isConnected, setIsConnected] = useState(false);
    const [pairingCode, setPairingCode] = useState(null);
    const socketRef = useRef(null);
    const isConnectedRef = useRef(false);

    useEffect(() => {
        const serverIp = manualServerIp || discoveredIp;
        if (!serverIp || !deviceId) return;

        const url = `http://${serverIp}:5000`;
        console.log('Connecting to:', url);
        
        socketRef.current = io(url, {
            reconnectionAttempts: 10,
            timeout: 10000
        });

        socketRef.current.on('connect', () => {
            console.log('Socket Connected');
            isConnectedRef.current = true;
            setIsConnected(true);
            setStatus('Ready');
            
            // Register device immediately upon connection
            socketRef.current.emit('register-mobile', { deviceId, token, name });
        });

        socketRef.current.on('disconnect', () => {
            isConnectedRef.current = false;
            setIsConnected(false);
            setStatus('Connection lost');
            setPairingCode(null);
        });

        socketRef.current.on('pairing-code', (data) => {
            setPairingCode(data.code);
        });

        socketRef.current.on('force-dial', async (data) => {
            console.log('Force Dialing:', data.phoneNumber);
            if (Platform.OS === 'android') {
                try {
                    await IntentLauncher.startActivityAsync('android.intent.action.CALL', {
                        data: `tel:${data.phoneNumber}`,
                    });
                } catch (err) {
                    console.error('Failed to launch dialer:', err);
                    // Fallback: open phone dialer
                    Linking.openURL(`tel:${data.phoneNumber}`);
                }
            } else if (Platform.OS === 'ios') {
                // iOS: use tel: URL scheme
                Linking.openURL(`tel:${data.phoneNumber}`).catch(() => {
                    Alert.alert('Error', 'Unable to open phone dialer');
                });
            }
        });

        socketRef.current.on('error', (err) => {
            setStatus(`Error: ${err.message}`);
        });

        // Pro Feature: Periodic Status Reporting
        const statusInterval = setInterval(() => {
            if (socketRef.current && isConnectedRef.current) {
                socketRef.current.emit('report-status', {
                    deviceId,
                    status: 'Active',
                    battery: 85, // Note: Real battery API requires native module
                    signal: 'Connected'
                });
            }
        }, 10000);

        return () => {
            clearInterval(statusInterval);
            if (socketRef.current) {
                socketRef.current.disconnect();
            }
        };
    }, [manualServerIp, discoveredIp, deviceId, token, name]);

    const requestPairingCode = () => {
        if (socketRef.current && isConnected) {
            socketRef.current.emit('request-pairing-code', { deviceId });
        }
    };

    return { status, isConnected, pairingCode, requestPairingCode };
}
