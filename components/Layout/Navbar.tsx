import React from 'react';
import { Home, ClipboardList, User, MessageCircle } from 'lucide-react';

const Navbar: React.FC<{ activeTab: string, onTabChange: (tab: string) => void }> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Market' },
    { id: 'bookings', icon: ClipboardList, label: 'Jobs' },
    { id: 'chats', icon: MessageCircle, label: 'Chat' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-6 left-6 right-6 max-w-sm mx-auto bg-slate-900 text-white rounded-[32px] flex justify-around items-center py-4 safe-bottom shadow-2xl z-50">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex flex-col items-center gap-1 transition-all flex-1 ${
            activeTab === tab.id ? 'text-white' : 'text-slate-500'
          }`}
        >
          <tab.icon size={22} className={activeTab === tab.id ? 'stroke-[3px]' : 'stroke-[2px]'} />
          {activeTab === tab.id && <div className="w-1 h-1 bg-white rounded-full mt-0.5"></div>}
        </button>
      ))}
    </nav>
  );
};

export default Navbar;