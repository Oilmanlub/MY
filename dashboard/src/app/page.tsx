"use client";

import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { Search, Bell, Sparkles, Activity as ActivityIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Modular Components
import { Sidebar } from '@/components/Sidebar';
import { Keypad } from '@/components/Keypad';
import { RecentCalls, StatCard } from '@/components/Activity';

export default function Dashboard() {
    const [phoneNumber, setPhoneNumber] = useState('+91');
    const [status, setStatus] = useState('Idle');
    const [isConnected, setIsConnected] = useState(false);
    const [isPaired, setIsPaired] = useState(false);
    const [pairingInput, setPairingInput] = useState('');
    const [deviceName] = useState('Android Pro Max'); 
    const [activeTab] = useState('keypad');
    const [battery, setBattery] = useState<number | null>(null);
    const [signal, setSignal] = useState<string | null>(null);
    
    const socketRef = useRef<ReturnType<typeof io> | null>(null);
    
    const [logs] = useState([
        { id: 1, number: '+1 555-0199', time: '10:30 AM', status: 'Completed', duration: '5m 12s' },
        { id: 2, number: '+1 555-0120', time: 'Yesterday', status: 'Missed', duration: '--' },
        { id: 3, number: '+1 555-0145', time: 'Mon', status: 'Completed', duration: '12m 04s' },
    ]);

    useEffect(() => {
        // Initialize socket inside useEffect to avoid SSR issues
        socketRef.current = io('http://localhost:5000');
        const socket = socketRef.current;

        socket.on('connect', () => {
            console.log('Socket connected');
            setIsConnected(true);
        });
        socket.on('disconnect', () => setIsConnected(false));
        
        socket.on('pairing-success', (data) => {
            if (data.deviceId && data.pairingSecret) {
                localStorage.setItem('phonesaas_deviceId', data.deviceId);
                localStorage.setItem('phonesaas_secret', data.pairingSecret);
                setIsPaired(true);
                setStatus('Successfully Paired!');
            }
        });

        socket.on('pairing-failed', (data) => {
            setStatus(`Pairing failed: ${data.message}`);
            setIsPaired(false);
        });

        socket.on('session-recovered', (data) => {
            console.log('Session recovered for device:', data.deviceId);
            setIsPaired(true);
            setStatus('Session restored');
        });

        socket.on('phone-status-update', (data) => {
            if (data.status) setStatus(data.status);
            if (data.battery !== undefined) setBattery(data.battery);
            if (data.signal !== undefined) setSignal(data.signal);
        });

        socket.on('error', (err) => setStatus(`Error: ${err.message}`));

        // Check for existing session
        const savedDeviceId = localStorage.getItem('phonesaas_deviceId');
        const savedSecret = localStorage.getItem('phonesaas_secret');
        if (savedDeviceId && savedSecret) {
            socket.emit('reconnect-dashboard', { deviceId: savedDeviceId });
            setIsPaired(true);
        }

        return () => {
            socket.off('connect');
            socket.off('disconnect');
            socket.off('pairing-success');
            socket.off('pairing-failed');
            socket.off('session-recovered');
            socket.off('phone-status-update');
            socket.off('error');
            socket.disconnect();
        };
    }, []);

    const handlePair = () => {
        if (!pairingInput || pairingInput.length !== 6) return;
        setStatus('Verifying pairing code...');
        socketRef.current?.emit('pair-dashboard', { code: pairingInput });
    };

    const signMessage = async (message: string, secret: string) => {
        const encoder = new TextEncoder();
        const keyData = encoder.encode(secret);
        const messageData = encoder.encode(message);
        
        const key = await crypto.subtle.importKey(
            'raw', 
            keyData, 
            { name: 'HMAC', hash: 'SHA-256' }, 
            false, 
            ['sign']
        );
        
        const signature = await crypto.subtle.sign('HMAC', key, messageData);
        return Array.from(new Uint8Array(signature))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    };

    const handleDial = async () => {
        const savedDeviceId = localStorage.getItem('phonesaas_deviceId');
        const savedSecret = localStorage.getItem('phonesaas_secret');
        if (!phoneNumber || !isPaired || !savedDeviceId || !savedSecret) return;
        
        setStatus('Signing request...');
        const signature = await signMessage(phoneNumber, savedSecret);
        
        setStatus('Initiating call...');
        socketRef.current?.emit('dashboard-call', { 
            deviceId: savedDeviceId,
            phoneNumber,
            signature
        });
    };

    const handleNumberClick = (num: string) => {
        setPhoneNumber(prev => prev + num);
    };

    const handleDelete = () => setPhoneNumber(prev => prev.slice(0, -1));

    const handleSignOut = () => {
        localStorage.removeItem('phonesaas_deviceId');
        localStorage.removeItem('phonesaas_secret');
        setIsPaired(false);
        setStatus('Signed out');
    };

    return (
        <div className="flex h-screen mesh-gradient text-white overflow-hidden font-sans">
            <Sidebar activeTab={activeTab} onSignOut={handleSignOut} />

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto px-12 py-10 relative">
                {/* Advanced Light Leak for depth */}
                <div className="absolute top-0 right-0 w-[800px] h-[600px] bg-[#1B3B5F]/10 blur-[120px] rounded-full -mr-40 -mt-40 pointer-events-none" />

                <header className="flex justify-between items-center mb-12 relative z-10">
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <div className="flex items-center gap-3 mb-2">
                             <div className="relative">
                                <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-[#34c759]' : 'bg-[#ff3b30]'}`}></div>
                                {isConnected && <div className="absolute inset-0 w-3 h-3 rounded-full bg-[#34c759] animate-ping opacity-40"></div>}
                            </div>
                            <span className="text-white/40 text-[10px] font-bold tracking-[0.2em] uppercase">
                                {isConnected ? `Synchronized: ${deviceName}` : 'System Offline'}
                            </span>
                        </div>
                        <h2 className="text-5xl font-black tracking-tight flex items-center gap-4">
                            MDM Keypad
                            <Sparkles className="text-[#1B3B5F]" size={24} />
                        </h2>
                    </motion.div>
                    
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center gap-8"
                    >
                        <div className="relative group">
                            <div className="absolute inset-0 bg-[#007aff]/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="glass-card rounded-[22px] px-6 py-3.5 flex items-center gap-4 border border-white/5 shadow-2xl relative z-10 transition-all focus-within:border-white/20">
                               <Search size={18} className="text-white/40 group-focus-within:text-[#007aff] transition-colors" />
                               <input 
                                    type="text" 
                                    placeholder="Intelligent Contacts Search..." 
                                    className="bg-transparent border-none outline-none text-sm w-64 text-white font-bold placeholder:text-white/20" 
                               />
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <motion.button whileHover={{ scale: 1.1 }} className="w-12 h-12 glass-card rounded-2xl flex items-center justify-center border-white/5 text-white/50">
                                <Bell size={20} />
                            </motion.button>
                            <div className="w-12 h-12 rounded-3xl bg-gradient-to-tr from-[#007aff] to-[#5ac8fa] border-4 border-black ring-1 ring-white/10 shadow-2xl overflow-hidden">
                                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=ProMax`} alt="User" />
                            </div>
                        </div>
                    </motion.div>
                </header>

                <div className="grid grid-cols-12 gap-12 relative z-10">
                    {/* Dialer Section */}
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="col-span-12 xl:col-span-5"
                    >
                        <Keypad 
                            phoneNumber={phoneNumber}
                            onNumberClick={handleNumberClick}
                            onDial={handleDial}
                            onDelete={handleDelete}
                            isPaired={isPaired}
                            status={status}
                            pairingInput={pairingInput}
                            setPairingInput={setPairingInput}
                            onPair={handlePair}
                            battery={battery}
                            signal={signal}
                        />
                    </motion.div>

                    {/* Activity & Insights Section */}
                    <div className="col-span-12 xl:col-span-7 space-y-12">
                        <RecentCalls logs={logs} />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                            <StatCard label="Live Performance" value="99.2%" delta="+0.4%" icon={ActivityIcon} />
                            <StatCard label="Data Encryption" value="AES-256" delta="Secured" icon={Lock} />
                        </div>

                        {/* Pro Status Panel */}
                        <motion.div 
                            whileHover={{ scale: 1.01 }}
                            className="glass-card p-10 rounded-[40px] flex items-center justify-between border-white/5 shadow-inner"
                        >
                            <div className="flex items-center gap-8">
                                <div className="w-16 h-16 rounded-[22px] bg-[#007aff]/10 flex items-center justify-center border border-[#007aff]/20">
                                    <Smartphone className="text-[#007aff]" size={36} />
                                </div>
                                <div className="space-y-1">
                                    <h4 className="text-xl font-black text-white tracking-tight">MDM Secure Tunnel v2.0</h4>
                                    <div className="text-sm text-white/30 font-bold uppercase tracking-widest flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-[#34c759] shadow-[0_0_10px_#34c759]" />
                                        End-to-End Encrypted
                                    </div>
                                </div>
                            </div>
                            <div className="px-6 py-3 bg-white text-black font-black text-xs rounded-2xl shadow-xl shadow-white/5 uppercase tracking-widest">
                                Status: Active
                            </div>
                        </motion.div>
                    </div>
                </div>
            </main>
        </div>
    );
}

// Ensure Lock is imported for usage in StatCard icon
const Lock = ({ size, className }: { size: number, className?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
);
