import React from 'react';
import { Phone, Delete, Battery, Signal, Wifi, Smartphone, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const LETTERS: Record<string, string> = {
    '2': 'ABC', '3': 'DEF',
    '4': 'GHI', '5': 'JKL', '6': 'MNO',
    '7': 'PQRS', '8': 'TUV', '9': 'WXYZ'
};

interface KeypadProps {
    phoneNumber: string;
    onNumberClick: (num: string) => void;
    onDial: () => void;
    onDelete: () => void;
    isPaired: boolean;
    status: string;
    pairingInput: string;
    setPairingInput: (val: string) => void;
    onPair: () => void;
    battery?: number | null;
    signal?: string | null;
}

export function Keypad({ 
    phoneNumber, 
    onNumberClick, 
    onDial, 
    onDelete, 
    isPaired, 
    status,
    pairingInput,
    setPairingInput,
    onPair,
    battery,
    signal
}: KeypadProps) {
    return (
        <section className="flex flex-col items-center">
            {/* Display Section */}
            <div className="w-full mb-12 relative">
                <AnimatePresence mode="wait">
                    <motion.div 
                        key={phoneNumber || 'empty'}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="text-7xl font-bold tracking-tight text-white/90 text-center selection:bg-[#007aff]/30"
                    >
                        {phoneNumber || <span className="opacity-10 text-white/20 tracking-tighter">Enter Number</span>}
                    </motion.div>
                </AnimatePresence>
                
                {/* Secondary Status Line */}
                <div className="flex justify-center items-center gap-4 mt-6">
                    <div className="px-3 py-1 rounded-full bg-white/5 border border-white/5 flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${isPaired ? 'bg-[#34c759]' : 'bg-white/20'}`} />
                        <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">
                            {isPaired ? (status === 'Idle' ? 'System Ready' : status) : 'Waiting for Pairing'}
                        </span>
                    </div>
                    {isPaired && battery !== undefined && (
                        <div className="flex items-center gap-3 opacity-60">
                             <div className="flex items-center gap-1.5 box-content">
                                <Battery size={14} className={battery && battery < 20 ? "text-[#ff3b30]" : "text-white/60"} />
                                <span className="text-[10px] font-bold text-white/60">{battery}%</span>
                             </div>
                             <Signal size={14} className="text-white/60" />
                        </div>
                    )}
                </div>
            </div>

            {/* Keypad Grid */}
            <div className="grid grid-cols-3 gap-x-8 gap-y-6 mb-12 w-full max-w-[340px]">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((num, i) => (
                    <motion.button 
                        key={num} 
                        whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.08)" }}
                        whileTap={{ scale: 0.92, backgroundColor: "rgba(255,255,255,0.12)" }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.02 }}
                        onClick={() => onNumberClick(num)}
                        className={`group relative flex flex-col items-center justify-center w-24 h-24 rounded-full transition-all border border-white/5 bg-white/5 ${!isPaired ? 'opacity-20 cursor-not-allowed' : 'cursor-pointer hover:border-white/10'}`}
                        disabled={!isPaired}
                    >
                        <span className="text-3xl font-semibold text-white/90 group-hover:text-white transition-colors">{num}</span>
                        {LETTERS[num] && (
                            <span className="text-[9px] font-bold text-white/30 group-hover:text-white/60 uppercase tracking-widest mt-0.5">
                                {LETTERS[num]}
                            </span>
                        )}
                        {num === '0' && <span className="text-[9px] font-extrabold text-white/30 group-hover:text-white/60 mt-0.5">+</span>}
                    </motion.button>
                ))}
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-center gap-14 w-full relative">
                {/* Pairing Overlay */}
                {!isPaired && (
                    <motion.div 
                        initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
                        animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
                        className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40"
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            className="w-full max-w-md glass-card p-10 rounded-[40px] border border-white/10 shadow-2xl text-center"
                        >
                            <div className="w-16 h-16 bg-[#007aff] rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#007aff]/30">
                                <Lock className="text-white" size={32} />
                            </div>
                            <h2 className="text-3xl font-extrabold text-white mb-3">Secure Connection</h2>
                            <p className="text-white/50 text-sm leading-relaxed mb-10 px-4">
                                Enter the 6-digit cryptographic code displayed on your **Mobile Companion** app to establish a secure tunnel.
                            </p>
                            
                            <div className="space-y-6">
                                <input 
                                    type="text" 
                                    maxLength={6}
                                    value={pairingInput}
                                    onChange={(e) => setPairingInput(e.target.value.replace(/\D/g, ''))}
                                    placeholder="000000" 
                                    className="w-full bg-white/5 border border-white/10 rounded-3xl px-6 py-6 text-center text-4xl font-mono font-bold tracking-[0.4em] text-white outline-none focus:border-[#007aff] focus:ring-8 focus:ring-[#007aff]/10 transition-all placeholder:text-white/5"
                                />
                                <motion.button 
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={onPair}
                                    className="w-full bg-gradient-to-tr from-[#007aff] to-[#5ac8fa] text-white py-5 rounded-3xl font-bold text-lg shadow-xl shadow-[#007aff]/20 active:opacity-90 transition-all uppercase tracking-widest"
                                >
                                    Verify Pairing
                                </motion.button>
                            </div>
                            {status.toLowerCase().includes('fail') && (
                                <motion.p 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="mt-6 text-sm text-[#ff3b30] font-bold"
                                >
                                    {status}
                                </motion.p>
                            )}
                        </motion.div>
                    </motion.div>
                )}

                <div className="w-16" /> {/* Placeholder for balance */}
                
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onDial}
                    disabled={!isPaired || !phoneNumber}
                    className={`w-28 h-28 rounded-full flex items-center justify-center text-white shadow-2xl transition-all ${
                        isPaired && phoneNumber 
                        ? 'bg-gradient-to-tr from-[#34c759] to-[#30d158] shadow-[#34c759]/30' 
                        : 'bg-white/5 text-white/10 border border-white/5 cursor-not-allowed shadow-none'
                    }`}
                >
                    <Phone size={44} fill="currentColor" strokeWidth={0} />
                </motion.button>

                <motion.button 
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onDelete}
                    className={`w-16 h-16 flex items-center justify-center rounded-2xl bg-white/5 border border-white/5 text-white/50 hover:text-[#ff3b30] hover:border-[#ff3b30]/20 transition-all ${!phoneNumber ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'}`}
                    disabled={!phoneNumber || !isPaired}
                >
                    <Delete size={24} />
                </motion.button>
            </div>
        </section>
    );
}
