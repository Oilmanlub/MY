import React from 'react';
import { LayoutGrid, History, Users, Settings, LogOut, Smartphone, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  activeTab: string;
  onSignOut?: () => void;
}

export function Sidebar({ activeTab, onSignOut }: SidebarProps) {
  return (
    <aside className="w-72 glass-sidebar border-r border-white/10 flex flex-col justify-between py-10 relative z-20">
      <div>
        <div className="flex items-center gap-4 px-8 mb-12">
          <motion.div 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 bg-gradient-to-tr from-[#1B3B5F] to-[#2B5B8F] rounded-2xl flex items-center justify-center shadow-lg ring-4 ring-[#1B3B5F]/20"
          >
            <Smartphone className="text-white" size={22} />
          </motion.div>
          <div>
            <h1 className="text-xl font-extrabold tracking-tighter text-white">MDM Call</h1>
            <div className="flex items-center gap-1.5">
                <ShieldCheck size={10} className="text-[#34c759]" />
                <span className="text-[10px] text-white/50 font-bold uppercase tracking-widest">Secured</span>
            </div>
          </div>
        </div>
        
        <nav className="space-y-2 px-4">
          <NavItem icon={<LayoutGrid size={20}/>} label="Interactive Keypad" active={activeTab === 'keypad'} />
          <NavItem icon={<History size={20}/>} label="Call Intelligence" active={activeTab === 'recents'} />
          <NavItem icon={<Users size={20}/>} label="Contact Book" active={activeTab === 'contacts'} />
          <NavItem icon={<Settings size={20}/>} label="System Settings" active={activeTab === 'settings'} />
        </nav>
      </div>
      
      <div className="px-4">
        <div className="p-5 rounded-3xl bg-white/5 border border-white/5 mb-6 text-center">
            <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest mb-1">Pairing Secret</p>
            <p className="text-xs font-mono text-white/80">•••• •••• ••••</p>
        </div>
        <NavItem icon={<LogOut size={20}/>} label="Secure Sign Out" onClick={onSignOut} />
      </div>
    </aside>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <motion.div 
        whileHover={{ x: 5 }}
        onClick={onClick}
        className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl cursor-pointer transition-all ${
      active 
      ? 'bg-white/10 text-white shadow-sm border border-white/10' 
      : 'text-white/50 hover:bg-white/5 hover:text-white/80'
    }`}>
      <span className={active ? "text-[#1B3B5F]" : ""}>{icon}</span>
      <span className="font-semibold text-sm tracking-tight">{label}</span>
      {active && <motion.div layoutId="activeDot" className="ml-auto w-1.5 h-1.5 rounded-full bg-[#1B3B5F]" />}
    </motion.div>
  );
}
