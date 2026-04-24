import React, { useState, Component } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, SafeAreaView, StatusBar, Platform } from 'react-native';
import { Smartphone, ShieldCheck, Activity, Wifi } from 'lucide-react-native';
import { useKeepAwake } from 'expo-keep-awake';

// Hooks
import { useIdentity } from './src/hooks/useIdentity';
import { useSocket } from './src/hooks/useSocket';
import { useDiscovery } from './src/hooks/useDiscovery';

class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <SafeAreaView style={styles.container}>
                    <View style={styles.content}>
                        <Text style={styles.title}>System Error</Text>
                        <Text style={styles.subtitle}>An unexpected error occurred.</Text>
                        <TouchableOpacity style={styles.buttonPrimary} onPress={() => this.setState({ hasError: false })}>
                            <Text style={styles.buttonText}>Try Again</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
);
}

export default function App() {
    return (
        <ErrorBoundary>
            <AppContent />
        </ErrorBoundary>
    );
}
}

function AppContent() {
    useKeepAwake();
    const [serverIp, setServerIp] = useState('');
    const { deviceId, token, name } = useIdentity();
    const { discoveredIp, isScanning } = useDiscovery();
    const { status, isConnected, pairingCode, requestPairingCode } = useSocket(discoveredIp, serverIp, deviceId, token, name);

    // Auto-fill discovered IP
    React.useEffect(() => {
        if (discoveredIp && !serverIp) {
            setServerIp(discoveredIp);
        }
    }, [discoveredIp, serverIp]);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Smartphone color="#1B3B5F" size={32} />
                    </View>
                    <Text style={styles.title}>MDM Call Management</Text>
                    <Text style={styles.subtitle}>Unified SaaS Companion</Text>
                </View>

                {/* Connection Section */}
                <View style={[styles.card, styles.glass]}>
                    <View style={styles.cardHeader}>
                        <Wifi color={isConnected ? "#34C759" : "#FF3B30"} size={20} />
                        <Text style={styles.cardTitle}>Bridge Status</Text>
                    </View>
                    
                    {isScanning && !serverIp && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15, backgroundColor: '#007AFF10', padding: 8, borderRadius: 8 }}>
                            <Activity size={14} color="#007AFF" />
                            <Text style={{ color: '#007AFF', fontSize: 13, fontWeight: '600', marginLeft: 8 }}>Searching for Dashboard...</Text>
                        </View>
                    )}
                    
                    {!isConnected && (
                        <View style={styles.inputContainer}>
                            <TextInput
                                style={styles.input}
                                placeholder="Enter Backend IP (e.g. 192.168.1.5)"
                                value={serverIp}
                                onChangeText={setServerIp}
                                keyboardType="numeric"
                            />
                        </View>
                    )}

                    <View style={styles.statusRow}>
                        <Text style={styles.statusLabel}>State:</Text>
                        <Text style={[styles.statusValue, isConnected ? styles.successText : styles.errorText]}>
                            {status}
                        </Text>
                    </View>
                </View>

                {/* Pairing Section */}
                {isConnected && (
                    <View style={styles.card}>
                        <View style={styles.cardHeader}>
                            <ShieldCheck color="#5856D6" size={20} />
                            <Text style={styles.cardTitle}>Cryptographic Pairing</Text>
                        </View>

                        {pairingCode ? (
                            <View style={styles.codeContainer}>
                                <Text style={styles.codeLabel}>EXPIRES IN 5 MINUTES</Text>
                                <Text style={styles.codeText}>{pairingCode}</Text>
                                <Text style={styles.codeInstruction}>Enter this on your Dashboard</Text>
                            </View>
                        ) : (
                            <TouchableOpacity 
                                style={styles.buttonPrimary} 
                                onPress={requestPairingCode}
                            >
                                <Text style={styles.buttonText}>Generate New Code</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Identity Info */}
                <View style={styles.footer}>
                    <View style={styles.idRow}>
                        <Activity size={12} color="#8E8E93" />
                        <Text style={styles.idText}>TOKEN: {token ? token.slice(0, 15) : '...'}...</Text>
                    </View>
                    <Text style={styles.copyright}>© 2026 MyPhoneSaaS Team</Text>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    content: {
        flex: 1,
        padding: 24,
        justifyContent: 'space-between',
    },
    header: {
        alignItems: 'center',
        marginTop: 40,
        marginBottom: 40,
    },
    logoContainer: {
        width: 64,
        height: 64,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 16,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#1C1C1E',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 15,
        color: '#8E8E93',
        marginTop: 4,
        fontWeight: '500',
    },
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 24,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 10,
    },
    cardTitle: {
        fontSize: 17,
        fontWeight: '700',
        color: '#1C1C1E',
    },
    inputContainer: {
        marginBottom: 16,
    },
    input: {
        backgroundColor: '#F2F2F7',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#1C1C1E',
        fontWeight: '500',
    },
    statusRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: 15,
        color: '#8E8E93',
        fontWeight: '600',
    },
    statusValue: {
        fontSize: 15,
        fontWeight: '700',
    },
    successText: {
        color: '#34C759',
    },
    errorText: {
        color: '#FF3B30',
    },
    codeContainer: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    codeLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#FF9500',
        letterSpacing: 1,
    },
    codeText: {
        fontSize: 48,
        fontWeight: '300',
        color: '#1C1C1E',
        marginVertical: 10,
        letterSpacing: 8,
    },
    codeInstruction: {
        fontSize: 13,
        color: '#8E8E93',
        fontWeight: '500',
    },
    buttonPrimary: {
        backgroundColor: '#007AFF',
        borderRadius: 14,
        paddingVertical: 16,
        alignItems: 'center',
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '600',
    },
    footer: {
        alignItems: 'center',
        marginBottom: 10,
    },
    idRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    idText: {
        fontSize: 10,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
        color: '#8E8E93',
    },
    copyright: {
        fontSize: 11,
        color: '#C7C7CC',
        fontWeight: '500',
    },
});
