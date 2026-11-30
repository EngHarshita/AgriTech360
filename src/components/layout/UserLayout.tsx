/**
 * UserLayout — Farmer/User Panel Layout
 * Completely separate from AdminLayout. No admin nav, no panel switcher.
 */
import React, { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Sprout,
  Layers,
  CloudSun,
  TrendingUp,
  FileText,
  UserCircle,
  HelpCircle,
  ExternalLink,
  Sparkles,
  Bell,
  MapPin,
  Search,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Check,
  Menu,
  X,
  AlertTriangle,
  Info,
  CheckCircle2,
  WifiOff,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useAgri } from '../../context/AgriContext';
import { useToast } from '../../context/ToastContext';
import { Badge } from '../common/Badge';

const FARMER_NAV_ITEMS = [
  {
    id: 'dashboard',
    path: '/dashboard',
    label: 'Overview Dashboard',
    hindiLabel: 'डैशबोर्ड',
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    id: 'farms',
    path: '/farm-management',
    label: 'My Fields & Parcels',
    hindiLabel: 'खेत व भूमि पार्सल',
    icon: <Layers className="w-5 h-5" />,
    badge: 'Fields',
    badgeVariant: 'accent' as const,
  },
  {
    id: 'crop-recommendation',
    path: '/crops',
    label: 'Crop Recommendation',
    hindiLabel: 'फसल सिफारिश (AI)',
    icon: <Sprout className="w-5 h-5" />,
    badge: 'AI ML',
    badgeVariant: 'success' as const,
  },
  {
    id: 'weather',
    path: '/weather',
    label: 'Weather Intelligence',
    hindiLabel: 'मौसम और कृषि सलाह',
    icon: <CloudSun className="w-5 h-5" />,
    badge: 'Live',
    badgeVariant: 'info' as const,
  },
  {
    id: 'mandi',
    path: '/mandi-prices',
    label: 'Market & Mandi Prices',
    hindiLabel: 'मंडी भाव (APMC)',
    icon: <TrendingUp className="w-5 h-5" />,
    badge: 'Live Bhav',
    badgeVariant: 'accent' as const,
  },
  {
    id: 'schemes',
    path: '/schemes',
    label: 'Government Schemes',
    hindiLabel: 'सरकारी योजनाएं',
    icon: <FileText className="w-5 h-5" />,
    badge: 'Kisan Yojna',
    badgeVariant: 'primary' as const,
  },
  {
    id: 'profile',
    path: '/profile',
    label: 'Farm & Profile',
    hindiLabel: 'प्रोफ़ाइल एवं खेत विवरण',
    icon: <UserCircle className="w-5 h-5" />,
  },
];

const POPULAR_LOCATIONS = [
  'Indore, Madhya Pradesh',
  'Bhopal, Madhya Pradesh',
  'Ujjain, Madhya Pradesh',
  'Karnal, Haryana',
  'Ludhiana, Punjab',
  'Pune, Maharashtra',
];

export const UserLayout: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { isHindi, setLanguage, t } = useLanguage();
  const { alerts, unreadAlertCount, markAlertAsRead, currentSelectedLocation, setCurrentSelectedLocation } = useAgri();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const locationRef = useRef<HTMLDivElement>(null);
  const alertsRef = useRef<HTMLDivElement>(null);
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
      const target = event.target as Node;
      if (locationRef.current && !locationRef.current.contains(target)) {
        setShowLocationMenu(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(target)) {
        setShowAlertsMenu(false);
      }
      if (userRef.current && !userRef.current.contains(target)) {
        setShowUserMenu(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowLocationMenu(false);
        setShowAlertsMenu(false);
        setShowUserMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // If not authenticated or not farmer, redirect
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
    showToast('Signed out of AgriTech360', 'info');
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#F5F7F6] flex flex-col antialiased text-slate-800 selection:bg-[#0B6B53]/20 selection:text-[#0B6B53]">
      {/* Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-[#0B6B53] focus:text-white focus:rounded-xl focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#1B8F6B] text-xs font-bold"
      >
        Skip to main content
      </a>

      {/* Offline Banner */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="bg-[#C77914] text-white px-4 py-2 text-xs font-bold text-center flex items-center justify-center gap-2 shadow-sm"
        >
          <WifiOff className="w-4 h-4" />
          <span>Offline Mode Active: Local farm cache enabled. Live mandi updates will sync once connectivity resumes.</span>
        </div>
      )}

      {/* ── NAVBAR ── */}
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Left: Mobile hamburger & Brand */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2.5 rounded-xl text-slate-700 hover:text-slate-950 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53] transition-colors cursor-pointer"
              aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div
              onClick={() => navigate('/dashboard')}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate('/dashboard'); }}
              aria-label="AgriTech360 Farmer Dashboard"
              className="flex items-center gap-2.5 cursor-pointer group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53] rounded-xl p-1"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0B6B53] flex items-center justify-center text-white shadow-sm shadow-[#0B6B53]/25 group-hover:scale-105 transition-transform shrink-0">
                <Sprout className="w-5 h-5 text-white" strokeWidth={2.2} aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 group-hover:text-[#0B6B53] transition-colors">
                    AgriTech<span className="text-[#0B6B53]">360</span>
                  </span>
                  <span className="hidden sm:inline text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#0B6B53]/10 text-[#0B6B53]">
                    Farmer Portal
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-500 hidden sm:block -mt-0.5">
                  {t('common.tagline')}
                </p>
              </div>
            </div>
          </div>

          {/* Location Selector */}
          <div ref={locationRef} className="hidden sm:flex items-center relative shrink-0">
            <button
              type="button"
              onClick={() => setShowLocationMenu(!showLocationMenu)}
              aria-expanded={showLocationMenu}
              aria-haspopup="listbox"
              aria-label="Select farming district"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200/90 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53] transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 text-[#0B6B53] shrink-0" aria-hidden="true" />
              <span className="max-w-[150px] truncate">{currentSelectedLocation}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </button>
            {showLocationMenu && (
              <div
                role="listbox"
                className="absolute top-full left-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Select Farming District
                </div>
                {POPULAR_LOCATIONS.map((loc) => (
                  <button
                    key={loc}
                    role="option"
                    aria-selected={currentSelectedLocation === loc}
                    onClick={() => {
                      setCurrentSelectedLocation(loc);
                      setShowLocationMenu(false);
                      showToast(`Farming district updated to ${loc}`, 'info');
                    }}
                    className="w-full text-left px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-[#F0F9F6] hover:text-[#0B6B53] flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span>{loc}</span>
                    {currentSelectedLocation === loc && <Check className="w-4 h-4 text-[#0B6B53]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Search bar */}
          <div className="hidden md:flex flex-1 max-w-md lg:max-w-lg mx-2 lg:mx-4 items-center relative text-slate-400">
            <Search className="w-4 h-4 absolute left-3.5 pointer-events-none text-slate-400" aria-hidden="true" />
            <input
              type="text"
              placeholder="Search crops, weather, mandi prices..."
              onClick={() => navigate('/mandi-prices')}
              aria-label="Search"
              className="w-full pl-10 pr-14 py-2 text-xs font-medium rounded-xl bg-slate-50/80 hover:bg-slate-100/70 border border-slate-200 focus:border-[#0B6B53] focus:bg-white text-slate-900 placeholder:text-slate-400 transition-all outline-none cursor-pointer shadow-sm"
              readOnly
            />
            <div className="absolute right-3 flex items-center gap-1 pointer-events-none">
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold text-slate-400 bg-white border border-slate-200 rounded shadow-sm">⌘ K</kbd>
            </div>
          </div>

          {/* Right: Language, Alerts, User */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Language Selector */}
            <div className="flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200/90 shadow-sm">
              <button
                type="button"
                onClick={() => { setLanguage('hi'); showToast('भाषा बदलकर हिंदी कर दी गई है', 'success'); }}
                aria-pressed={isHindi}
                aria-label="हिंदी भाषा चुनें"
                className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${isHindi ? 'bg-[#0B6B53] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'}`}
              >
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => { setLanguage('en'); showToast('Language changed to English', 'info'); }}
                aria-pressed={!isHindi}
                aria-label="Select English language"
                className={`px-2 py-1 rounded-lg text-xs font-black transition-all cursor-pointer ${!isHindi ? 'bg-[#0B6B53] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'}`}
              >
                EN
              </button>
            </div>

            {/* Mobile Search */}
            <button
              type="button"
              onClick={() => navigate('/mandi-prices')}
              className="md:hidden p-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53]"
              aria-label="Search"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Notifications */}
            <div ref={alertsRef} className="relative">
              <button
                type="button"
                onClick={() => setShowAlertsMenu(!showAlertsMenu)}
                aria-expanded={showAlertsMenu}
                aria-haspopup="dialog"
                aria-label={`Farm advisories, ${unreadAlertCount} unread`}
                className="relative p-2 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53] transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {unreadAlertCount > 0 && (
                  <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center ring-2 ring-white" aria-hidden="true">
                    {unreadAlertCount}
                  </span>
                )}
              </button>
              {showAlertsMenu && (
                <div
                  role="dialog"
                  aria-label="Farm alerts and advisory center"
                  className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-3 z-50 animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 pb-2.5 border-b border-black/[0.05] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-sm text-slate-900">Farm Alerts & Advisory</span>
                      {unreadAlertCount > 0 && <Badge variant="danger" size="sm">{unreadAlertCount} unread</Badge>}
                    </div>
                    <button
                      onClick={() => { alerts.forEach((a) => markAlertAsRead(a.id)); showToast('All advisories marked as read', 'info'); }}
                      className="text-xs text-[#0B6B53] hover:text-[#095B46] hover:underline font-bold cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-black/[0.04] py-1">
                    {alerts.map((alert) => (
                      <div
                        key={alert.id}
                        onClick={() => markAlertAsRead(alert.id)}
                        className={`p-3.5 px-4 hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${!alert.read ? 'bg-[#F0F9F6]' : ''}`}
                      >
                        <div className="mt-0.5 shrink-0">
                          {alert.type === 'danger' && <AlertTriangle className="w-4 h-4 text-rose-600" />}
                          {alert.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                          {alert.type === 'info' && <Info className="w-4 h-4 text-sky-600" />}
                          {alert.type === 'success' && <CheckCircle2 className="w-4 h-4 text-[#0B6B53]" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-900 truncate">{alert.title}</p>
                            <span className="text-[10px] font-medium text-slate-400 shrink-0">{alert.timestamp}</span>
                          </div>
                          <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 leading-relaxed">{alert.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="px-4 pt-2.5 border-t border-black/[0.05] text-center">
                    <button
                      onClick={() => { setShowAlertsMenu(false); navigate('/weather'); }}
                      className="text-xs font-bold text-[#0B6B53] hover:text-[#095B46] flex items-center justify-center gap-1.5 w-full py-1 cursor-pointer"
                    >
                      View All Weather Advisories <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div ref={userRef} className="relative">
              <button
                type="button"
                onClick={() => setShowUserMenu(!showUserMenu)}
                aria-expanded={showUserMenu}
                aria-haspopup="menu"
                aria-label="User account menu"
                className="flex items-center gap-2.5 p-1 pl-1.5 pr-3 rounded-full hover:bg-slate-100/80 border border-slate-200/90 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6B53] transition-colors cursor-pointer bg-slate-50/60"
              >
                <img
                  src={user.avatar}
                  alt={`${user.name}'s profile`}
                  className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                />
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight">{user.name}</div>
                  <div className="text-[10px] font-medium text-slate-500 leading-tight">
                    {user.farmDetails ? `${user.farmDetails.totalAcres} Acres • ${user.farmDetails.soilType}` : 'Registered Farmer'}
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
              </button>

              {showUserMenu && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-4 py-2.5 border-b border-black/[0.05]">
                    <p className="text-xs font-black text-slate-900">{user.name}</p>
                    <p className="text-[11px] font-medium text-slate-500 truncate">{user.email}</p>
                    <Badge variant="success" size="sm" className="mt-2 uppercase">
                      Farmer Panel {user.farmDetails ? `(${user.farmDetails.totalAcres} Ac)` : ''}
                    </Badge>
                  </div>
                  <button
                    role="menuitem"
                    onClick={() => { setShowUserMenu(false); navigate('/profile'); }}
                    className="w-full text-left px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-slate-950 flex items-center gap-2.5 cursor-pointer transition-colors"
                  >
                    <UserIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
                    Manage Farm Profile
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
        {/* Sidebar */}
        <>
          {/* Mobile Backdrop */}
          {isMobileMenuOpen && (
            <div
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 md:hidden"
            />
          )}

          <aside
            className={`fixed md:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-[280px] min-w-[280px] max-w-[280px] bg-gradient-to-b from-[#0D2B23] via-[#09221C] to-[#061813] border-r border-white/[0.08] flex flex-col justify-between transition-transform duration-300 ease-in-out shrink-0 text-white ${
              isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
            }`}
          >
            <div className="p-4 space-y-2 overflow-y-auto flex-1 scrollbar-thin">
              {/* Section Label */}
              <div className="px-3 pb-2 pt-1 text-[10px] font-black uppercase tracking-widest text-[#50CAA2]/70">
                🌾 Farmer Portal
              </div>

              {/* Nav Items */}
              <nav className="space-y-1" aria-label="Farmer navigation">
                {FARMER_NAV_ITEMS.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <button
                      key={item.id}
                      onClick={() => { navigate(item.path); setIsMobileMenuOpen(false); }}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[46px] rounded-xl text-xs font-bold transition-all duration-200 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B8F6B] cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#0B6B53] to-[#147657] text-white shadow-lg shadow-[#0B6B53]/35 border border-[#1B8F6B]/40'
                          : 'text-slate-300 hover:bg-white/[0.06] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <span
                          className={`transition-colors shrink-0 ${
                            active ? 'text-white drop-shadow-[0_0_8px_rgba(80,202,162,0.5)]' : 'text-[#8DCAB9]/70 group-hover:text-white'
                          }`}
                          aria-hidden="true"
                        >
                          {item.icon}
                        </span>
                        <div className="text-left">
                          <span className="block truncate text-xs font-bold leading-tight">
                            {isHindi && item.hindiLabel ? item.hindiLabel : item.label}
                          </span>
                          <span
                            className={`block text-[10px] font-semibold leading-none mt-1 ${
                              active ? 'text-[#DCF6EC]' : 'text-slate-400 group-hover:text-slate-300'
                            }`}
                          >
                            {isHindi && item.hindiLabel ? item.label : item.hindiLabel}
                          </span>
                        </div>
                      </div>
                      {item.badge && (
                        <span
                          className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full shrink-0 transition-colors ${
                            active
                              ? 'bg-white/20 text-white border border-white/30'
                              : item.badgeVariant === 'accent'
                              ? 'bg-[#F5B642]/20 text-[#F5B642] border border-[#F5B642]/30'
                              : item.badgeVariant === 'info'
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                              : 'bg-[#1B8F6B]/25 text-[#8BDFC1] border border-[#1B8F6B]/30'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* AI Advisory Banner */}
              <div className="pt-4">
                <div className="p-4 rounded-2xl bg-gradient-to-br from-white/[0.06] to-white/[0.02] border border-white/[0.09] backdrop-blur-md relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#1B8F6B]/15 rounded-full blur-2xl pointer-events-none" />
                  <div className="flex items-center gap-2 mb-1.5 text-[#8BDFC1]">
                    <Sparkles className="w-4 h-4 text-[#F5B642] animate-pulse" />
                    <span className="text-xs font-black tracking-tight text-white">Smart Advisory Engine</span>
                  </div>
                  <p className="text-[11px] text-slate-300/90 leading-relaxed font-normal">
                    Trained on regional soil health, weather radar, and historical APMC rates.
                  </p>
                  <button
                    onClick={() => { navigate('/crops'); setIsMobileMenuOpen(false); }}
                    className="mt-3 text-[11px] font-bold text-[#F5B642] hover:text-[#F8D076] flex items-center gap-1.5 group cursor-pointer transition-colors"
                  >
                    <span>Launch Soil Analysis</span>
                    <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </div>
            </div>

            {/* Farmer Status Footer */}
            <div className="p-4 border-t border-white/[0.08] bg-black/20">
              <div className="flex items-center gap-3">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-xl object-cover border border-[#1B8F6B]/40 shrink-0 shadow-sm"
                />
                <div className="truncate flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-300 truncate">
                    {user.location?.district}, {user.location?.state}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                    <span className="text-[10px] text-[#8BDFC1] font-semibold">
                      {user.farmDetails ? `${user.farmDetails.totalAcres} Acres Registered` : 'Registered Farmer'}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 hover:text-slate-200 transition-colors">
                  <HelpCircle className="w-3.5 h-3.5 text-[#50CAA2]" /> Kisan Helpline: 1551
                </span>
                <span className="text-[#8DCAB9]/70 text-[10px] font-mono">v1.0 Production</span>
              </div>
            </div>
          </aside>
        </>

        {/* Main Content */}
        <main id="main-content" tabIndex={-1} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto outline-none">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="mt-auto border-t border-black/[0.06] bg-white py-6 text-center text-xs text-slate-600">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 tracking-tight">AgriTech<span className="text-[#0B6B53]">360</span></span>
            <span>•</span>
            <span className="font-semibold text-slate-500">Premium Agriculture Intelligence Platform</span>
          </div>
          <div className="text-slate-500 text-[11px] font-medium">
            Team: <strong className="text-slate-800">Harshita</strong> (Frontend) • <strong className="text-slate-800">Divyanshi</strong> (Backend) • <strong className="text-slate-800">Khushi</strong> (DB & Testing) • <strong className="text-slate-800">Pragati</strong> (ML & Research)
          </div>
        </div>
      </footer>
    </div>
  );
};
