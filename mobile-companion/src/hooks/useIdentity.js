import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Linking from 'expo-linking';

export function useIdentity() {
    const [deviceId, setDeviceId] = useState(null);
    const [token, setToken] = useState(null);
    const [name, setName] = useState('Android Device');

    useEffect(() => {
        async function loadIdentity() {
            try {
                let savedId = await AsyncStorage.getItem('phonesaas_deviceId');
                let savedToken = await AsyncStorage.getItem('phonesaas_token');
                
                if (!savedId) {
                    // Generate new persistent identity
                    savedId = Math.random().toString(36).substring(7);
                    savedToken = `mobile_${savedId}_${Date.now()}`;
                    
                    await AsyncStorage.setItem('phonesaas_deviceId', savedId);
                    await AsyncStorage.setItem('phonesaas_token', savedToken);
                }

                setDeviceId(savedId);
                setToken(savedToken);
                
                // Set name based on device info (or default)
                setName('Companion Pro');
            } catch (err) {
                console.error('Failed to load identity', err);
            }
        }
        loadIdentity();
    }, []);

    return { deviceId, token, name };
}
