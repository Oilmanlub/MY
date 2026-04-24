import React from 'react';
import { PhoneCall, PhoneMissed, Play, TrendingUp, Zap, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';

interface Log {
    id: number;
    number: string;
    time: string;
    status: string;
    duration: string;
}

export function RecentCalls({ logs }: { logs: Log[] }) {
    return (
        <section className="relative z-10">
            <div className="flex justify-between items-center mb-8">
                <h3 className="font-extrabold text-2xl tracking-tight text-white">Call Intelligence</h3>
                <motion.button 
                    whileHover={{ scale: 1.05 }}
                    className="text-[#007aff] text-xs font-bold uppercase tracking-widest bg-white/5 border border-white/5 px-4 py-2 rounded-2xl hover:bg-white/10 transition-all"
                >
                    View History
                </motion.button>
            </div>
            
            <div className="glass-card rounded-[32px] border border-white/10 overflow-hidden shadow-2xl">
                {logs.map((log, i) => (
                    <motion.div 
                        key={log.id} 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className={`flex items-center justify-between p-6 bg-white/0 ${i !== logs.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/5 transition-all cursor-pointer group`}
                    >
                        <div className="flex items-center gap-6">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${log.status === 'Missed' ? 'bg-[#ff3b30]/20' : 'bg-white/5'}`}>
                                {log.status === 'Missed' ? 
                                    <PhoneMissed className="text-[#ff3b30]" size={20} /> : 
                                    <PhoneCall className="text-[#34c759]" size={20} />
                                }
                            </div>
                            <div>
                                <div className={`font-bold text-lg tracking-tight ${log.status === 'Missed' ? 'text-[#ff3b30]' : 'text-white/90'}`}>
                                    {log.number}
                                </div>
                                <div className="text-[10px] text-white/30 font-extrabold mt-0.5 tracking-widest uppercase">
                                    {log.status === 'Missed' ? 'IGNORED' : 'CONNECTED'}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-10">
                            <div className="text-right">
                                <div className="text-sm font-bold text-white/80">{log.time}</div>
                                {log.status === 'Completed' && <div className="text-xs text-white/40 font-semibold mt-1">{log.duration}</div>}
                            </div>
                            <motion.button 
                                whileHover={{ scale: 1.1, rotate: 5 }}
                                className="bg-[#007aff] w-10 h-10 flex items-center justify-center rounded-2xl text-white shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                            >
                                <Play size={16} fill="currentColor" strokeWidth={0} />
                            </motion.button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </section>
    );
}

export function StatCard({ label, value, delta, icon: Icon = Zap }: { label: string, value: string, delta: string, icon?: any }) {
    return (
        <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-8 rounded-[32px] border border-white/10 relative overflow-hidden group transition-all shadow-xl"
        >
            <div className="absolute -top-4 -right-4 p-8 text-white/5 group-hover:text-[#007aff]/10 transition-colors">
                <Icon size={80} />
            </div>
            
            <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 rounded-full bg-[#007aff]" />
                <div className="text-white/40 text-[10px] font-bold tracking-widest uppercase">{label}</div>
            </div>
            
            <div className="flex items-end gap-4 relative z-10">
                <div className="text-4xl font-extrabold tracking-tighter text-white">{value}</div>
                {delta && (
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-xl text-[10px] font-bold mb-1.5 ${delta.includes('+') ? 'bg-[#34c759]/20 text-[#34c759]' : 'bg-white/10 text-white/60'}`}>
                        {delta.includes('+') && <TrendingUp size={10} />}
                        {delta}
                    </div>
                )}
            </div>
        </motion.div>
    );
}
