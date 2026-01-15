import { Link, useNavigate, useLocation } from 'react-router-dom';
import { User, LogOut, LayoutDashboard, Bell, ChevronDown, CheckCircle2, Info, Clock, AlertCircle, Menu, X, Trophy, Users, Gamepad2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { getNotifications, getUnreadNotificationCount, markNotificationRead, markAllNotificationsRead } from '../lib/api';
import { Button } from '../ui/button';

export function Navbar({ user, onLogout }) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const [data, countData] = await Promise.all([
        getNotifications(),
        getUnreadNotificationCount()
      ]);
      setNotifications(data.slice(0, 5));
      setUnreadCount(countData.unread_count);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  const getDashboardLink = () => {
    if (!user) return '/login';
    const role = user.profile?.role || 'player';
    if (role === 'turf_owner') return '/dashboard/turf';
    if (role === 'host') return '/dashboard/host';
    return '/dashboard/player';
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = user?.profile?.role === 'host' ? [
    { name: 'Dashboard', path: '/dashboard/host' },
    { name: 'Tournament Management', path: '/tournaments/create' },
  ] : user?.profile?.role === 'turf_owner' ? [
    { name: 'Dashboard', path: '/dashboard/turf' },
    { name: 'Venue Settings', path: '/turf-management' },
  ] : [
    { name: 'Home', path: '/' },
    { name: 'Matchmaking', path: '/matchmaking' },
    { name: 'Tournaments', path: '/tournaments' },
  ];

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      isScrolled ? 'bg-dark-bg/95 border-b border-dark-border py-3 shadow-md' : 'bg-transparent py-5'
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to={user?.profile?.role === 'host' ? '/dashboard/host' : user?.profile?.role === 'turf_owner' ? '/dashboard/turf' : "/"} className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold font-display text-white">
            PlayPal
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {navLinks.map((link) => (
            <Link 
              key={link.path}
              to={link.path}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                isActive(link.path) 
                  ? 'bg-brand-500 text-white shadow-md' 
                  : 'text-dark-muted hover:text-white hover:bg-white/5'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    setShowUserMenu(false);
                  }}
                  className={`p-2.5 rounded-xl bg-dark-card border transition-all relative ${
                    showNotifications ? 'border-brand-500 text-white shadow-sm' : 'border-dark-border text-dark-muted hover:text-white'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-dark-bg">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute top-full right-0 mt-3 w-80 bg-dark-card border border-dark-border rounded-2xl shadow-xl overflow-hidden animate-fade-in z-50">
                    <div className="px-5 py-4 border-b border-dark-border flex items-center justify-between bg-white/5">
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">Notifications</h3>
                      {unreadCount > 0 && (
                        <button 
                          onClick={async () => {
                            await markAllNotificationsRead();
                            fetchNotifications();
                          }}
                          className="text-[10px] font-bold text-brand-500 hover:text-brand-400 uppercase tracking-widest transition-colors"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto custom-scrollbar">
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <div 
                            key={notif.id}
                            onClick={async () => {
                              if (!notif.is_read) {
                                await markNotificationRead(notif.id);
                                fetchNotifications();
                              }
                              setShowNotifications(false);
                            }}
                            className={`px-5 py-4 border-b border-dark-border last:border-0 cursor-pointer transition-colors hover:bg-white/5 relative group ${
                              !notif.is_read ? 'bg-brand-500/5' : ''
                            }`}
                          >
                            {!notif.is_read && (
                              <div className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-brand-500 rounded-full" />
                            )}
                            <div className="flex gap-3">
                              <div className="w-8 h-8 rounded-lg bg-dark-bg flex items-center justify-center shrink-0 border border-dark-border group-hover:border-brand-500/30 transition-colors">
                                {notif.type === 'enrollment' ? <Users className="w-4 h-4 text-blue-500" /> :
                                 notif.type === 'match' ? <Gamepad2 className="w-4 h-4 text-purple-500" /> :
                                 <Trophy className="w-4 h-4 text-brand-500" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm text-dark-text leading-snug mb-1">{notif.message}</p>
                                <div className="flex items-center gap-2 text-[10px] text-dark-muted font-bold uppercase tracking-wider">
                                  <Clock className="w-3 h-3" />
                                  {new Date(notif.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-12 text-center">
                          <Bell className="w-8 h-8 text-dark-muted mx-auto mb-3 opacity-20" />
                          <p className="text-xs text-dark-muted font-bold uppercase tracking-widest">No notifications</p>
                        </div>
                      )}
                    </div>
                    <button 
                      onClick={() => navigate('/notifications')}
                      className="w-full py-3 text-[10px] font-bold text-dark-muted hover:text-white hover:bg-white/5 uppercase tracking-widest border-t border-dark-border transition-all"
                    >
                      View All
                    </button>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="relative">
                <button 
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-3 pl-1 pr-3 py-1 rounded-2xl bg-dark-card border border-dark-border hover:border-brand-500/50 transition-all"
                >
                  <div className="w-8 h-8 rounded-xl bg-brand-500/20 text-brand-500 flex items-center justify-center font-bold">
                    {user.username[0].toUpperCase()}
                  </div>
                  <span className="text-sm font-semibold text-dark-text hidden sm:block">{user.username}</span>
                  <ChevronDown className={`w-4 h-4 text-dark-muted transition-transform ${showUserMenu ? 'rotate-180' : ''}`} />
                </button>

                {showUserMenu && (
                  <div className="absolute top-full right-0 mt-3 w-56 bg-dark-card border border-dark-border rounded-2xl shadow-xl py-2 animate-fade-in overflow-hidden">
                    <div className="px-4 py-3 border-b border-dark-border bg-white/5">
                      <p className="text-sm font-bold text-white truncate">{user.email}</p>
                      <p className="text-xs text-dark-muted capitalize">{user.profile?.role?.replace('_', ' ')}</p>
                    </div>
                    <button 
                      onClick={() => { navigate(getDashboardLink()); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-dark-text hover:bg-white/5 flex items-center gap-2"
                    >
                      <LayoutDashboard className="w-4 h-4 text-brand-500" /> Dashboard
                    </button>
                    <button 
                      onClick={() => { navigate('/profile'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2.5 text-sm text-dark-text hover:bg-white/5 flex items-center gap-2"
                    >
                      <User className="w-4 h-4 text-brand-500" /> {user.profile?.role === 'turf_owner' ? 'Venue Profile' : 'My Profile'}
                    </button>
                    <div className="h-px bg-dark-border my-1" />
                    <button 
                      onClick={onLogout}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 flex items-center gap-2 transition-colors"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex gap-3">
              <Button variant="ghost" onClick={() => navigate('/login')}>Login</Button>
              <Button onClick={() => navigate('/signup')}>Join Now</Button>
            </div>
          )}
          
          <button className="md:hidden p-2 text-dark-muted" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
