
import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { UserStats } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: any;
  stats?: UserStats; // Add stats prop
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, user, stats, onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isAuthPage = location.pathname.startsWith('/auth');
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // If we are on the Auth page, render it without the standard landing layout wrapper
  if (isAuthPage) {
    return <>{children}</>;
  }

  const isActive = (path: string) => location.pathname === path;

  // Calculate dynamic level
  const totalHours = stats?.totalHours || 0;
  const level = Math.floor(totalHours / 5) + 1; // Level up every 5 hours
  const userStreak = stats?.streak || 0;

  // Define sidebar links
  const sidebarLinks = [
    { name: 'Dashboard', path: '/', icon: '🏠' },
    { name: 'Explore Skills', path: '/explore', icon: '🔍' },
  ];

  const handleLogoutClick = () => {
    setIsLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    setIsLogoutModalOpen(false);
    onLogout();
    navigate('/');
  };

  if (!user) {
    // Guest Layout (Landing Page)
    return (
      <div className="min-h-screen flex flex-col">
        <header className="fixed top-0 w-full z-50 glass-header border-b border-slate-100 shadow-sm shadow-slate-200/20">
          <div className="max-w-7xl mx-auto px-6 h-24 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-4 group">
              <div className="w-12 h-12 rounded-[1rem] btn-gradient flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-indigo-200 group-hover:scale-110 transition-transform">G</div>
              <span className="text-2xl font-black text-slate-900 tracking-tighter">Graskills<span className="text-indigo-600">.ai</span></span>
            </Link>
            
            <div className="flex items-center gap-6">
              <Link to="/auth?mode=login" className="text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors px-4 py-2 uppercase tracking-widest">Sign In</Link>
              <Link to="/auth?mode=signup" className="btn-gradient px-8 py-3.5 rounded-2xl text-xs font-black text-white shadow-indigo-200 shadow-xl uppercase tracking-widest">Join for free</Link>
            </div>
          </div>
        </header>
        <main className="flex-grow pt-24">
          {children}
        </main>
      </div>
    );
  }

  // Authenticated Layout (Dashboard with Sidebar)
  return (
    <div className="min-h-screen flex bg-slate-50/30">
      {/* Premium Sidebar */}
      <aside className="fixed left-0 top-0 h-full sidebar bg-white border-r border-slate-100 z-40 flex flex-col shadow-2xl shadow-slate-200/30">
        <div className="p-10">
          <Link to="/" className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-[1rem] btn-gradient flex items-center justify-center text-white font-black text-2xl shadow-lg">G</div>
            <span className="text-xl font-black text-slate-900 tracking-tighter">Graskills</span>
          </Link>
        </div>

        <nav className="flex-grow px-6 space-y-3">
          <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-5 mb-6">Experience</div>
          {sidebarLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-bold transition-all ${
                isActive(link.path) 
                ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
                : 'text-slate-500 hover:bg-slate-50 hover:text-indigo-600'
              }`}
            >
              <span className="text-xl">{link.icon}</span>
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="p-8 mt-auto space-y-4">
          <div className="bg-slate-50 rounded-[2.5rem] p-6 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-md">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-black text-slate-900 truncate">{user.name}</div>
                <div className="text-[10px] text-slate-400 truncate uppercase tracking-widest font-bold">Lvl {level} Initiate</div>
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleLogoutClick}
            className="w-full py-3.5 rounded-2xl text-[10px] font-black text-slate-400 hover:text-white hover:bg-red-500 transition-all uppercase tracking-[0.2em] border border-slate-200 border-dashed hover:border-transparent group"
          >
            Log out <span className="group-hover:ml-1 transition-all">→</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow ml-[280px]">
        <header className="h-24 glass-header sticky top-0 z-30 px-10 flex justify-between items-center">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
            <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Workspace</span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900 text-xs font-bold capitalize tracking-tight">{location.pathname.replace('/', '') || 'Dashboard'}</span>
          </div>
          
          <div className="flex items-center gap-8">
            {userStreak > 0 ? (
                <div className="hidden md:flex items-center gap-3 px-6 py-2.5 bg-amber-50 rounded-2xl border border-amber-100 shadow-sm">
                <span className="text-amber-500 animate-bounce">🔥</span>
                <span className="text-[10px] font-black text-amber-700 uppercase tracking-widest">{userStreak} Day Streak</span>
                </div>
            ) : (
                <div className="hidden md:flex items-center gap-3 px-6 py-2.5 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="text-slate-400">🌑</span>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Day 0</span>
                </div>
            )}
            
            <div className="h-10 w-px bg-slate-100"></div>

            <button className="relative w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm">
              🔔
              {/* Only show dot if something important (removed for now) */}
            </button>
          </div>
        </header>

        <main className="p-12 max-w-7xl mx-auto min-h-screen">
          {children}
        </main>
      </div>

      {/* Logout Confirmation Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white p-8 rounded-[2rem] shadow-2xl max-w-sm w-full text-center border border-slate-100 transform scale-100 transition-all">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl text-red-500">
              🚪
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Sign out?</h3>
            <p className="text-slate-500 font-medium text-sm mb-8">Do you really want to log out from your account?</p>
            <div className="flex gap-3">
              <button 
                onClick={() => setIsLogoutModalOpen(false)}
                className="flex-1 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={confirmLogout}
                className="flex-1 py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 shadow-lg shadow-red-200 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Layout;
