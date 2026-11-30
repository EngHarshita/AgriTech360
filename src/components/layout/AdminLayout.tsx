/**
 * AdminLayout — Admin Panel Layout
 * Completely separate from UserLayout. Slate/dark-blue theme, admin nav only.
 * Farmers cannot access this layout.
 */
import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  TrendingUp,
  FileText,
  Bell,
  ShieldAlert,
  BarChart3,
  LogOut,
  ChevronDown,
  Menu,
  X,
  RefreshCw,
  Shield,
  WifiOff,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../common/Badge';

const ADMIN_NAV_ITEMS = [
  {
    id: 'admin-dashboard',
    path: '/admin/dashboard',
    label: 'Admin Dashboard',
    sub: 'Platform overview & telemetry',
    icon: <LayoutDashboard className="w-5 h-5" />,
    badge: 'Admin',
    badgeColor: 'rose' as const,
  },
  {
    id: 'admin-users',
    path: '/admin/users',
    label: 'User Management',
    sub: 'Manage registered farmers',
    icon: <Users className="w-5 h-5" />,
    badge: 'Registry',
    badgeColor: 'slate' as const,
  },
  {
    id: 'admin-crops',
    path: '/admin/crops',
    label: 'Crop Records',
    sub: 'AI advisory & crop data',
    icon: <Sprout className="w-5 h-5" />,
    badge: 'AI ML',
    badgeColor: 'green' as const,
  },
  {
    id: 'admin-mandi',
    path: '/admin/mandi',
    label: 'Mandi Records',
    sub: 'APMC price management',
    icon: <TrendingUp className="w-5 h-5" />,
    badge: 'APMC',
    badgeColor: 'amber' as const,
  },
  {
    id: 'admin-schemes',
    path: '/admin/schemes',
    label: 'Government Schemes',
    sub: 'Subsidy scheme catalog',
    icon: <FileText className="w-5 h-5" />,
    badge: 'Yojana',
    badgeColor: 'blue' as const,
  },
  {
    id: 'admin-alerts',
    path: '/admin/alerts',
    label: 'Alerts & Announcements',
    sub: 'Platform-wide alerts',
    icon: <Bell className="w-5 h-5" />,
    badge: 'Live',
    badgeColor: 'rose' as const,
  },
  {
    id: 'admin-analytics',
    path: '/admin/analytics',
    label: 'Analytics',
    sub: 'System statistics',
    icon: <BarChart3 className="w-5 h-5" />,
    badge: 'Stats',
    badgeColor: 'slate' as const,
  },
];

export const AdminLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isHindi, setLanguage } = useLanguage();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') setShowUserMenu(false); };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Redirect non-admin or unauthenticated users
  if (!isAuthenticated || !user) return <Navigate to="/admin/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/unauthorized" replace />;

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
    showToast('Signed out of Admin Panel', 'info');
    navigate('/admin/login');
  };

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const badgeClass = (color: string, active: boolean) => {
    if (active) return 'bg-white/20 text-white border border-white/30';
    switch (color) {
      case 'rose': return 'bg-rose-500/20 text-rose-300 border border-rose-400/30';
      case 'green': return 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30';
      case 'amber': return 'bg-amber-500/20 text-amber-300 border border-amber-400/30';
      case 'blue': return 'bg-sky-500/20 text-sky-300 border border-sky-400/30';
      default: return 'bg-slate-500/20 text-slate-300 border border-slate-400/30';
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col antialiased text-slate-800 selection:bg-rose-500/20 selection:text-rose-700">
      {/* Skip Link */}
      <a
        href="#admin-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-slate-800 focus:text-white focus:rounded-xl focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-rose-400 text-xs font-bold"
      >
        Skip to main content
      </a>

      {/* Offline Banner */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-rose-700 text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-sm"
        >
          <WifiOff className="w-4 h-4" />
          <span>Admin Panel: Offline Mode — API calls will fail until connectivity is restored.</span>
        </div>
      )}

      {/* ── ADMIN NAVBAR ── */}
      <header className="sticky top-0 z-40 w-full bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-white/[0.08] shadow-lg">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Mobile hamburger & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 transition-colors cursor-pointer"
              aria-label={isMobileMenuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div
              onClick={() => navigate('/admin/dashboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate('/admin/dashboard'); }}
              aria-label="AgriTech360 Admin Dashboard"
              className="flex items-center gap-2.5 cursor-pointer group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded-xl p-1"
            >
              <div className="w-10 h-10 rounded-xl bg-rose-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <Shield className="w-5 h-5 text-white" strokeWidth={2.2} aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-white group-hover:text-rose-200 transition-colors">
                    AgriTech<span className="text-rose-400">360</span>
                  </span>
                  <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Admin Control
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-400 hidden sm:block -mt-0.5">
                  Platform Administration & Governance
                </p>
              </div>
            </div>
          </div>

          {/* Center: Admin Panel badge */}
          <div className="hidden md:flex flex-1 items-center justify-center">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/10 border border-rose-400/20">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span className="text-xs font-black text-rose-300 uppercase tracking-wider">Administration Panel</span>
              <span className="text-[10px] text-slate-400 font-medium">— Restricted Access</span>
            </div>
          </div>

          {/* Right: Language, User */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Selector */}
            <div className="flex items-center p-0.5 rounded-xl bg-white/[0.06] border border-white/[0.1] shadow-sm">
              <button
                type="button"
                onClick={() => { setLanguage('hi'); showToast('भाषा बदलकर हिंदी कर दी गई है', 'success'); }}
                aria-pressed={isHindi}
                aria-label="हिंदी भाषा चुनें"
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${isHindi ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'}`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => { setLanguage('en'); showToast('Language changed to English', 'info'); }}
                aria-pressed={!isHindi}
                aria-label="Select English language"
                className={`px-2 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${!isHindi ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'}`}
              >
                EN
              </button>
            </div>

            {/* Refresh button */}
            <button
              type="button"
              onClick={() => { window.location.reload(); }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 transition-colors cursor-pointer"
              title="Refresh admin data"
              aria-label="Refresh"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* User Profile */}
            <div ref={userRef} className="relative">
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                aria-expanded={showUserMenu}
                aria-haspopup="menu"
                aria-label="Admin account menu"
                className="flex items-center gap-2.5 p-1 pl-1.5 pr-3 rounded-full hover:bg-white/[0.1] border border-white/[0.12] shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 transition-colors cursor-pointer bg-white/[0.06]"
              >
                <img
                  src={user.avatar}
                  alt={`${user.name}'s profile`}
                  className="w-8 h-8 rounded-full object-cover border border-rose-400/40 shrink-0"
                />
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-white leading-tight">{user.name}</div>
                  <div className="text-[10px] font-medium text-rose-300 leading-tight">Platform Administrator</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              </button>

              {showUserMenu && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95"
                >
                  <div className="px-4 py-2.5 border-b border-black/[0.05]">
                    <p className="text-xs font-black text-slate-900">{user.name}</p>
                    <p className="text-[11px] font-medium text-slate-500 truncate">{user.email}</p>
                    <Badge variant="danger" size="sm" className="mt-2 uppercase">Admin Control Panel</Badge>
                  </div>
                  <button
                    role="menuitem"
                    onClick={() => { setShowUserMenu(false); navigate('/admin/dashboard'); }}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    Admin Profile
                  </button>
                  <button
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-[#EF4444] hover:bg-rose-50 flex items-center gap-2.5 border-t border-black/[0.05] cursor-pointer transition-colors"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── BODY: Sidebar + Main ── */}
      <div className="flex flex-1 w-full mx-auto max-w-[1600px]">
        {/* Admin Sidebar */}
        <>
          {/* Mobile Backdrop */}
          {isMobileMenuOpen && (
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 md:hidden"
            />
          )}

          <aside
            className={`fixed md:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-[280px] min-w-[280px] max-w-[280px] bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 border-r border-white/[0.08] flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 text-white ${
              isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
            }`}
            style={{ background: 'linear-gradient(to bottom, #0f172a, #1e293b, #0f172a)' }}
          >
            <div className="p-4 space-y-2 overflow-y-auto flex-1 scrollbar-thin">
              {/* Section Label */}
              <div className="px-3 pb-2 pt-1 flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                <span className="text-[10px] font-black uppercase tracking-widest text-rose-300/70">Administration Control</span>
              </div>

              {/* Nav Items */}
              <nav className="space-y-1" aria-label="Admin navigation">
                {ADMIN_NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.id}
                      onClick={() => { navigate(item.path); setIsMobileMenuOpen(false); }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[46px] rounded-xl text-xs font-bold transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-rose-700 to-rose-600 text-white shadow-lg shadow-rose-700/35 border border-rose-500/40'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <span
                          className={`transition-colors shrink-0 ${
                            active ? 'text-white drop-shadow-[0_0_8px_rgba(251,113,133,0.5)]' : 'text-slate-400/70 group-hover:text-white'
                          }`}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <div className="text-left">
                          <span className="block truncate text-xs font-bold leading-tight">{item.label}</span>
                          <span
                            className={`block text-[10px] font-semibold leading-none mt-1 ${
                              active ? 'text-rose-200' : 'text-slate-400 group-hover:text-slate-300'
                            }`}
                          >
                            {item.sub}
                          </span>
                        </div>
                      </div>
                      {item.badge && (
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 transition-colors ${badgeClass(item.badgeColor, active)}`}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Quick Links */}
              <div className="pt-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/[0.09] backdrop-blur-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-2 mb-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-black tracking-tight text-white">Admin Quick Actions</span>
                  </div>
                  <p className="text-[11px] text-slate-300/90 leading-relaxed font-normal">
                    Manage users, monitor platform health, and review audit logs.
                  </p>
                  <button
                    onClick={() => { navigate('/admin/users'); setIsMobileMenuOpen(false); }}
                    className="mt-3 text-[11px] font-bold text-rose-300 hover:text-rose-200 flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <span>Manage Farmers →</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Admin Account Footer */}
            <div className="p-4 border-t border-white/[0.08] bg-black/20">
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-xl object-cover border border-rose-500/40 shrink-0 shadow-sm"
                />
                <div className="truncate flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-300 truncate">{user.email}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                    <span className="text-[10px] text-rose-300 font-semibold">Platform Administrator</span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-white/[0.08]">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 text-[11px] text-slate-400 hover:text-rose-300 transition-colors cursor-pointer py-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="font-semibold">Sign Out of Admin Panel</span>
                </button>
              </div>
            </div>
          </aside>
        </>

        {/* Main Content */}
        <main id="admin-main-content" tabIndex={-1} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto outline-none bg-slate-50/50">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t border-black/[0.06] bg-slate-900 py-4 text-center text-xs text-slate-400">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-extrabold text-white tracking-tight">AgriTech<span className="text-rose-400">360</span></span>
            <span className="text-slate-500">•</span>
            <span className="font-semibold text-slate-400">Admin Control Panel — Restricted Access</span>
          </div>
          <div className="text-slate-500 text-[11px] font-medium">
            Authorized Administrators Only
          </div>
        </div>
      </footer>
    </div>
  );
};
