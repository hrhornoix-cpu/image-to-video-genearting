
import React from 'react';
import { AppView } from '../types';

interface LayoutProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ currentView, onViewChange, children }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'chat', label: 'Expert Chat', icon: '💬' },
    { id: 'image', label: 'Image Creator', icon: '🎨' },
    { id: 'video', label: 'Video Studio', icon: '🎬' },
    { id: 'live', label: 'Live Voice', icon: '🎙️' },
  ];

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-950 text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/10 flex flex-col glass z-50">
        <div className="p-6">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            ULTRA STUDIO
          </h1>
          <p className="text-xs text-gray-400 mt-1">Powered by Gemini 3</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as AppView)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
                currentView === item.id 
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20' 
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center space-x-3 p-2 bg-white/5 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold">U</div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">Pro User</p>
              <p className="text-xs text-gray-500 truncate">Workspace Active</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-auto">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.1),transparent)] pointer-events-none" />
        <div className="max-w-6xl mx-auto p-8 relative">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
