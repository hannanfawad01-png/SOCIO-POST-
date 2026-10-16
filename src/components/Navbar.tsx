import React from 'react';
import { 
  CalendarClock, 
  Smartphone, 
  BarChart3, 
  ShieldCheck, 
  Link2, 
  LogOut, 
  LogIn, 
  Lock
} from 'lucide-react';
import { User } from '../types';
import { authService } from '../services/authService';

export type NavTab = 'scheduler' | 'accessibility' | 'accounts' | 'analytics' | 'admin';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onLogout,
}) => {
  const isAdmin = currentUser?.role === 'admin';
  const isPasscodeUnlocked = isAdmin && authService.isAdminPasscodeUnlocked();

  return (
    <header className="flex items-center justify-between gap-8 px-6 py-3.5 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md sticky top-0 z-40">
      {/* Zone 1: Single text element wordmark */}
      <div 
        onClick={() => setActiveTab('scheduler')}
        className="flex items-center gap-2.5 cursor-pointer whitespace-nowrap shrink-0 group"
      >
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/30 group-hover:bg-indigo-500 transition-colors">
          <CalendarClock className="w-4 h-4" />
        </div>
        <span className="text-base font-bold tracking-tight text-white group-hover:text-indigo-200 transition-colors">
          AutoFlow Dispatch
        </span>
      </div>

      {/* Zone 2: 4-5 concise single-line nav links */}
      <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-400">
        <button
          onClick={() => setActiveTab('scheduler')}
          className={`flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'scheduler' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
          }`}
        >
          <CalendarClock className="w-3.5 h-3.5" />
          <span>Scheduler</span>
        </button>

        <button
          onClick={() => setActiveTab('accessibility')}
          className={`flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'accessibility' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>Accessibility Engine</span>
        </button>

        <button
          onClick={() => setActiveTab('accounts')}
          className={`flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'accounts' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
          }`}
        >
          <Link2 className="w-3.5 h-3.5" />
          <span>Connected APIs</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'analytics' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics</span>
        </button>

        <button
          onClick={() => setActiveTab('admin')}
          className={`flex items-center gap-1.5 py-1 transition-colors whitespace-nowrap shrink-0 ${
            activeTab === 'admin' ? 'text-indigo-400 font-semibold' : 'hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Admin Console</span>
          {isAdmin ? (
            isPasscodeUnlocked ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 ml-0.5" />
            ) : (
              <Lock className="w-3 h-3 text-amber-400 ml-0.5" />
            )
          ) : (
            <Lock className="w-3 h-3 text-slate-500 ml-0.5" />
          )}
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center gap-3 shrink-0">
        {currentUser ? (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end text-right">
              <span className="text-xs font-semibold text-slate-200 leading-tight">
                {currentUser.name}
              </span>
              <span className="text-[11px] text-slate-400 leading-none">
                {currentUser.role === 'admin' ? 'Root Admin' : 'Standard User'}
              </span>
            </div>
            <button
              onClick={onLogout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors shadow-sm shadow-indigo-600/30 whitespace-nowrap shrink-0"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
        )}
      </div>
    </header>
  );
};
