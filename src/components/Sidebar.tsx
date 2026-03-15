import React from 'react';
import { 
  LayoutDashboard, 
  History, 
  Users, 
  Settings, 
  TrendingUp,
  LogOut,
  Globe,
  FileText
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'ledger', label: 'Financial Ledger', icon: FileText },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white text-slate-900 h-screen flex flex-col border-r border-slate-200 shadow-sm">
      <div className="p-8 flex items-center gap-3">
        <div className="bg-slate-900 p-2 rounded-lg">
          <Globe size={24} className="text-white" />
        </div>
        <h1 className="text-xl font-black tracking-tighter uppercase">Global Exchange</h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id 
                ? 'bg-slate-100 text-slate-900 font-bold border border-slate-200 shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <item.icon size={20} className={activeTab === item.id ? 'text-slate-900' : 'text-slate-400'} />
            <span className="text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-100">
        <div className="bg-slate-50 p-4 rounded-xl mb-6 border border-slate-100">
          <div className="flex items-center gap-2 text-slate-900 mb-2">
            <TrendingUp size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">Market Rates</span>
          </div>
          <p className="text-xs text-slate-500 font-medium">USD/BDT: 110.50</p>
          <p className="text-xs text-slate-500 font-medium">TRY/BDT: 3.42</p>
        </div>
        
        <button className="w-full flex items-center gap-3 px-4 py-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
          <LogOut size={20} />
          <span className="text-sm font-bold">Sign Out</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
