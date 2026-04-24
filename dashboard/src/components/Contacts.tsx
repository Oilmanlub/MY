"use client";

import React, { useState } from 'react';
import { Phone, Search, UserPlus, MoreVertical, Star, Trash2, Edit2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface Contact {
  id: number;
  name: string;
  phone: string;
  email?: string;
  starred: boolean;
  lastCalled?: string;
}

const initialContacts: Contact[] = [
  { id: 1, name: 'John Smith', phone: '+1 555-0101', email: 'john@example.com', starred: true, lastCalled: '2h ago' },
  { id: 2, name: 'Sarah Johnson', phone: '+1 555-0102', email: 'sarah@example.com', starred: true, lastCalled: 'Yesterday' },
  { id: 3, name: 'Mike Davis', phone: '+1 555-0103', email: 'mike@example.com', starred: false, lastCalled: '3 days ago' },
  { id: 4, name: 'Emily Brown', phone: '+1 555-0104', email: 'emily@example.com', starred: false },
  { id: 5, name: 'David Wilson', phone: '+1 555-0105', email: 'david@example.com', starred: false, lastCalled: '1 week ago' },
  { id: 6, name: 'Lisa Anderson', phone: '+1 555-0106', email: 'lisa@example.com', starred: false },
  { id: 7, name: 'James Taylor', phone: '+1 555-0107', email: 'james@example.com', starred: false },
  { id: 8, name: 'Jennifer Martinez', phone: '+1 555-0108', email: 'jennifer@example.com', starred: false },
];

export function Contacts({ onCall }: { onCall?: (phone: string) => void }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<Contact[]>(initialContacts);
  const [showStarredOnly, setShowStarredOnly] = useState(false);

  const filteredContacts = contacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         contact.phone.includes(searchQuery);
    const matchesStar = showStarredOnly ? contact.starred : true;
    return matchesSearch && matchesStar;
  });

  const toggleStar = (id: number) => {
    setContacts(prev => prev.map(c => 
      c.id === id ? { ...c, starred: !c.starred } : c
    ));
  };

  const handleCall = (phone: string) => {
    if (onCall) {
      onCall(phone);
    }
  };

  return (
    <section className="relative z-10">
      <div className="flex justify-between items-center mb-8">
        <h3 className="font-extrabold text-2xl tracking-tight text-white">Contact Book</h3>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          className="text-[#007aff] text-xs font-bold uppercase tracking-widest bg-white/5 border border-white/5 px-4 py-2 rounded-2xl hover:bg-white/10 transition-all flex items-center gap-2"
        >
          <UserPlus size={14} />
          Add Contact
        </motion.button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" />
          <input 
            type="text" 
            placeholder="Search contacts..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-white placeholder:text-white/20 outline-none focus:border-[#007aff] transition-all"
          />
        </div>
        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowStarredOnly(!showStarredOnly)}
          className={`px-4 py-3 rounded-2xl border transition-all flex items-center gap-2 ${
            showStarredOnly 
              ? 'bg-[#ffcc00]/20 border-[#ffcc00]/30 text-[#ffcc00]' 
              : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Star size={18} fill={showStarredOnly ? "currentColor" : "none"} />
        </motion.button>
      </div>
      
      <div className="glass-card rounded-[32px] border border-white/10 overflow-hidden shadow-2xl">
        {filteredContacts.length === 0 ? (
          <div className="p-12 text-center">
            <UserPlus size={48} className="mx-auto text-white/20 mb-4" />
            <p className="text-white/40 font-medium">No contacts found</p>
          </div>
        ) : (
          filteredContacts.map((contact, i) => (
            <motion.div 
              key={contact.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`flex items-center justify-between p-5 bg-white/0 ${i !== filteredContacts.length - 1 ? 'border-b border-white/5' : ''} hover:bg-white/5 transition-all group`}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#1B3B5F] to-[#2B5B8F] flex items-center justify-center text-white font-bold">
                  {contact.name.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="font-bold text-lg text-white/90">{contact.name}</div>
                    {contact.starred && <Star size={14} className="text-[#ffcc00]" fill="#ffcc00" />}
                  </div>
                  <div className="text-sm text-white/40 font-medium">{contact.phone}</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {contact.lastCalled && (
                  <span className="text-xs text-white/30 mr-2">{contact.lastCalled}</span>
                )}
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => toggleStar(contact.id)}
                  className="p-2 rounded-xl text-white/40 hover:text-[#ffcc00] transition-colors"
                >
                  <Star size={18} fill={contact.starred ? "#ffcc00" : "none"} />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  onClick={() => handleCall(contact.phone)}
                  className="bg-[#34c759] w-10 h-10 flex items-center justify-center rounded-xl text-white shadow-lg opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Phone size={16} fill="currentColor" strokeWidth={0} />
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  className="p-2 rounded-xl text-white/20 hover:text-white/60 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <MoreVertical size={18} />
                </motion.button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </section>
  );
}
