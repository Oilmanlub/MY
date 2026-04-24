"use client";

import React, { useState } from 'react';
import { Settings as SettingsIcon, Shield, Bell, Wifi, Smartphone, Info, ChevronRight, Power } from 'lucide-react';
import { motion } from 'framer-motion';

interface SettingsProps {
  deviceName?: string;
  onDisconnect?: () => void;
}

export function Settings({ deviceName = 'Android Pro Max', onDisconnect }: SettingsProps) {
  const [notifications, setNotifications] = useState(true);
  const [sound, setSound] = useState(true);
  const [keepAwake, setKeepAwake] = useState(true);

  const settingsSections = [
    {
      title: 'Connection',
      items: [
        { 
          icon: Wifi, 
          label: 'Auto-Discovery', 
          description: 'Automatically find dashboard on network',
          type: 'toggle',
          value: true,
          disabled: true
        },
        { 
          icon: Smartphone, 
          label: 'Keep Alive', 
          description: 'Maintain connection when app is backgrounded',
          type: 'toggle',
          value: keepAwake,
          onChange: (v: boolean) => setKeepAwake(v)
        },
      ]
    },
    {
      title: 'Notifications',
      items: [
        { 
          icon: Bell, 
          label: 'Push Notifications', 
          description: 'Receive call status alerts',
          type: 'toggle',
          value: notifications,
          onChange: (v: boolean) => setNotifications(v)
        },
        { 
          icon: Power, 
          label: 'Sound', 
          description: 'Play sound on incoming requests',
          type: 'toggle',
          value: sound,
          onChange: (v: boolean) => setSound(v)
        },
      ]
    },
    {
      title: 'Security',
      items: [
        { 
          icon: Shield, 
          label: 'HMAC Signature', 
          description: 'Cryptographically sign all dial requests',
          type: 'info',
          value: 'Enabled'
        },
      ]
    },
    {
      title: 'System',
      items: [
        { 
          icon: Info, 
          label: 'Version', 
          description: 'MyPhoneSaaS PRO MAX',
          type: 'info',
          value: '1.0.0'
        },
        { 
          icon: Power, 
          label: 'Disconnect', 
          description: 'Sign out and clear session',
          type: 'action',
          value: '',
          onClick: onDisconnect
        },
      ]
    },
  ];

  return (
    <section className="relative z-10">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-extrabold text-2xl tracking-tight text-white">System Settings</h3>
      </div>

      <div className="space-y-8">
        <div className="glass-card p-6 rounded-[24px] border border-white/10">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#007aff] to-[#5ac8fa] flex items-center justify-center">
              <Smartphone size={24} className="text-white" />
            </div>
            <div>
              <div className="font-bold text-lg text-white">{deviceName}</div>
              <div className="text-sm text-white/40">Connected Device</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#34c759]" />
            <span className="text-xs text-white/60 font-medium">Secure Connection Active</span>
          </div>
        </div>

        {settingsSections.map((section, sectionIndex) => (
          <div key={section.title}>
            <h4 className="text-xs font-bold text-white/40 uppercase tracking-widest mb-4 ml-2">
              {section.title}
            </h4>
            <div className="glass-card rounded-[24px] border border-white/10 overflow-hidden">
              {section.items.map((item, itemIndex) => (
                <motion.div 
                  key={item.label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: sectionIndex * 0.1 + itemIndex * 0.05 }}
                  className={`flex items-center justify-between p-5 ${
                    itemIndex !== section.items.length - 1 ? 'border-b border-white/5' : ''
                  } ${item.type === 'action' ? 'cursor-pointer hover:bg-white/5' : ''}`}
                  onClick={item.type === 'action' ? item.onClick : undefined}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      item.type === 'action' ? 'bg-[#ff3b30]/10 text-[#ff3b30]' : 'bg-white/5 text-white/60'
                    }`}>
                      <item.icon size={20} />
                    </div>
                    <div>
                      <div className={`font-semibold ${
                        item.type === 'action' ? 'text-[#ff3b30]' : 'text-white/90'
                      }`}>
                        {item.label}
                      </div>
                      <div className="text-xs text-white/40 font-medium">{item.description}</div>
                    </div>
                  </div>
                  
                  {item.type === 'toggle' && (
                    <button
                      onClick={() => item.onChange?.(!item.value)}
                      disabled={item.disabled}
                      className={`w-14 h-8 rounded-full transition-all relative ${
                        item.value ? 'bg-[#34c759]' : 'bg-white/10'
                      } ${item.disabled ? 'opacity-50' : ''}`}
                    >
                      <motion.div 
                        className="absolute top-1 w-6 h-6 rounded-full bg-white shadow-lg"
                        animate={{ left: item.value ? '1.5rem' : '0.25rem' }}
                      />
                    </button>
                  )}
                  
                  {item.type === 'info' && (
                    <span className="text-sm text-white/40 font-medium">{item.value}</span>
                  )}
                  
                  {item.type === 'action' && (
                    <ChevronRight size={20} className="text-[#ff3b30]" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}