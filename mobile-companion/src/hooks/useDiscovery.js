import { useEffect, useState, useRef } from 'react';
import Zeroconf from 'react-native-zeroconf';

let zeroconfInstance = null;
try {
    zeroconfInstance = new Zeroconf();
} catch (e) {
    console.error('❌ Zeroconf initialization fatal error:', e);
}

export const useDiscovery = (scanDelayMs = 2000) => {
    const [discoveredIp, setDiscoveredIp] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const hasScannedRef = useRef(false);

    useEffect(() => {
        if (!zeroconfInstance) {
            console.warn('⚠️ Discovery unavailable: Zeroconf instance is null');
            return;
        }

        const onStart = () => setIsScanning(true);
        const onStop = () => setIsScanning(false);
        const onResolved = (service) => {
            if (service.addresses && service.addresses.length > 0) {
                const ipv4 = service.addresses.find(addr => 
                    addr.includes('.') && 
                    !addr.startsWith('127.') && 
                    !addr.startsWith('169.254')
                );
                if (ipv4) {
                    console.log('✨ Discovery: Found Dashboard at', ipv4);
                    setDiscoveredIp(ipv4);
                }
            }
        };
        const onError = (err) => {
            console.error('❌ Discovery: Search failed', err);
            setIsScanning(false);
        };

        zeroconfInstance.on('start', onStart);
        zeroconfInstance.on('stop', onStop);
        zeroconfInstance.on('resolved', onResolved);
        zeroconfInstance.on('error', onError);

        const startScan = () => {
            if (hasScannedRef.current) return;
            hasScannedRef.current = true;
            
            try {
                console.log('📡 Discovery: Starting background scan...');
                zeroconfInstance.scan('myphonesaas', 'tcp');
            } catch (err) {
                console.error('Discovery scan error:', err);
            }
        };

        const timer = setTimeout(startScan, scanDelayMs);

        return () => {
            clearTimeout(timer);
            try {
                zeroconfInstance.stop();
                zeroconfInstance.removeListener('start', onStart);
                zeroconfInstance.removeListener('stop', onStop);
                zeroconfInstance.removeListener('resolved', onResolved);
                zeroconfInstance.removeListener('error', onError);
            } catch (e) {
                console.warn('Discovery cleanup warning:', e);
            }
        };
    }, []);

    return { discoveredIp, isScanning };
};
