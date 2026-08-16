'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '@/context/app-context';
import { useEffect, useState, useRef } from 'react';
import {
  IconChart,
  IconUsers,
  IconGive,
  IconTarget,
  IconClipboard,
  IconCalendar,
  IconMegaphone,
  IconMessage,
  IconFileText,
  IconSettings,
  IconShield,
  IconUser,
  OnlineLogoIcon,
} from '@/components/icons';
import { t } from '@/lib/i18n';

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { href: '/admin/dashboard', icon: <IconChart size={18} />, label: 'Dashboard' },
      { href: '/admin/analytics', icon: <IconShield size={18} />, label: 'Analytics' },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { href: '/admin/members', icon: <IconUsers size={18} />, label: 'Members' },
      { href: '/admin/contributions', icon: <IconGive size={18} />, label: 'Contributions' },
      { href: '/admin/campaigns', icon: <IconTarget size={18} />, label: 'Campaigns' },
      { href: '/admin/attendance', icon: <IconClipboard size={18} />, label: 'Attendance' },
      { href: '/admin/events', icon: <IconCalendar size={18} />, label: 'Events' },
      { href: '/admin/announcements', icon: <IconMegaphone size={18} />, label: 'Announcements' },
      { href: '/admin/messages', icon: <IconMessage size={18} />, label: 'Messages' },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { href: '/admin/reports', icon: <IconFileText size={18} />, label: 'Reports' },
      { href: '/admin/settings', icon: <IconSettings size={18} />, label: 'Settings' },
    ],
  },
];

export default function AdminLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    user,
    isInitialized,
    toasts,
    sidebarOpen,
    setSidebarOpen,
    logout,
    theme,
    toggleTheme,
    stats,
    messages,
    notifications,
    setNotifications,
    language,
    settings,
  } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    setShowSearchResults(true);
    setIsSearching(true);

    const debounceId = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
        const data = await res.json();
        setSearchResults(data.results || []);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(debounceId);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const unreadCount = notifications?.filter((n) => n.unread)?.length || 0;
  const markAllRead = () => {
    if (setNotifications) {
      setNotifications(notifications.map((n) => ({ ...n, unread: false })));
      fetch('/api/notifications/mark-read', { method: 'POST' }).catch(() => { });
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      document.documentElement.style.setProperty('--nav-scroll', `${window.scrollY}px`);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    let touchStartY = 0;
    const handleTouchStart = (e) => {
      if (window.scrollY <= 0) {
        touchStartY = e.touches[0].clientY;
      }
    };
    const handleTouchEnd = (e) => {
      if (window.scrollY <= 0 && touchStartY > 0 && window.innerWidth <= 1024) {
        const touchY = e.changedTouches[0].clientY;
        if (touchY - touchStartY > 80) {
          setMobileSearchOpen(true);
          setTimeout(() => {
            const input = document.getElementById('mobile-search-input');
            if (input) input.focus();
          }, 100);
        }
      }
      touchStartY = 0;
    };
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);
    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  useEffect(() => {
    if (isInitialized && (!user || user.role !== 'admin')) router.push('/login');
  }, [user, isInitialized, router]);

  if (!isInitialized || !user || user.role !== 'admin') return null;

  const currentPage = NAV_SECTIONS.flatMap((s) => s.items).find((i) => i.href === pathname);

  return (
    <div className="layout-root admin-layout">
      <style>{`
        body { background-color: var(--bg-primary) !important; }
      `}</style>
      {/* Sidebar Overlay */}
      <div
        className={`mobile-nav-overlay ${sidebarOpen ? 'mobile-open' : ''}`}
        onClick={() => setSidebarOpen(false)}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          WebkitBackdropFilter: 'blur(4px)',
          zIndex: 98,
          opacity: sidebarOpen ? 1 : 0,
          pointerEvents: sidebarOpen ? 'auto' : 'none',
          transition: 'opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      />
      <style>{`
        @media (min-width: 1025px) { .mobile-nav-overlay { display: none !important; } }
      `}</style>
      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} style={{ top: 0 }}>
        {/* Brand Avatar */}
        <div
          className="sidebar-brand"
          style={{
            padding: 'var(--space-lg)',

            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            className="avatar-circle"
            onClick={() => {
              router.push('/admin/settings');
              setSidebarOpen(false);
            }}
            style={{
              cursor: 'pointer',
              width: 40,
              height: 40,
              fontSize: 18,
              background: user?.photo
                ? `url("${user.photo}") center/cover`
                : `url("/logo.png") center/cover`,
              color: '#fff',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
            }}
          >
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section">
                {t(section.label.toLowerCase().replace(' ', '_'), language)}
              </div>
              {section.items.map((item) => {
                let badgeCount = item.badge;
                if (item.label === 'Members' && stats?.pendingMembers > 0)
                  badgeCount = stats.pendingMembers;
                if (item.label === 'Contributions' && stats?.pendingContributions > 0)
                  badgeCount = stats.pendingContributions;
                if (item.label === 'Messages') {
                  const unread = messages?.filter((m) => m.unread).length;
                  if (unread > 0) badgeCount = unread;
                }

                return (
                  <button
                    key={item.href}
                    className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
                    onClick={() => {
                      router.push(item.href);
                      setSidebarOpen(false);
                    }}
                    style={{ width: '100%' }}
                  >
                    <span className="link-icon">{item.icon}</span>
                    {t(item.label.toLowerCase().replace(' ', '_'), language)}
                    {badgeCount ? <span className="link-badge">{badgeCount}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div style={{ padding: 'var(--space-md)' }}>
          <button
            className="sidebar-link"
            onClick={() => {
              logout();
            }}
            style={{ width: '100%', color: 'var(--soft-red)' }}
          >
            <span className="link-icon">
              <OnlineLogoIcon name="log-out" />
            </span>
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && (
        <div
          className="animate-fade-in-down"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            height: 'var(--topbar-height)',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            zIndex: 10002,
            display: 'flex',
            alignItems: 'center',
            padding: '0 var(--space-xl)',
            gap: 12,
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          }}
        >
          <OnlineLogoIcon name="search" size={20} color="var(--text-tertiary)" />
          <input
            id="mobile-search-input"
            type="text"
            placeholder="Search anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => { if (searchQuery.trim()) setShowSearchResults(true); }}
            onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontSize: 16,
            }}
          />
          <button onClick={() => { setMobileSearchOpen(false); setSearchQuery(''); }}>
            <OnlineLogoIcon name="x" size={24} color="var(--text-tertiary)" />
          </button>

          {showSearchResults && (
            <div
              className="animate-fade-in-up"
              style={{
                position: 'absolute',
                top: '100%',
                left: 'var(--space-md)',
                right: 'var(--space-md)',
                marginTop: 8,
                background: 'rgba(25, 25, 30, 0.95)',
                backdropFilter: 'blur(24px)',
                WebkitBackdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                borderRadius: 'var(--radius-md)',
                boxShadow: 'var(--glass-shadow-lg)',
                zIndex: 1000,
                overflow: 'hidden',
                maxHeight: 400,
                overflowY: 'auto',
              }}
            >
              {isSearching ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                  <div className="animate-spin" style={{ display: 'inline-block', width: 24, height: 24, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%' }} />
                </div>
              ) : searchResults.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {searchResults.map((result) => (
                    <button
                      key={result.id}
                      onClick={() => {
                        router.push(result.href);
                        setMobileSearchOpen(false);
                        setSearchQuery('');
                        setShowSearchResults(false);
                      }}
                      style={{
                        padding: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        background: 'transparent',
                        border: 'none',
                        borderBottom: '1px solid rgba(255,255,255,0.05)',
                        color: 'var(--text-primary)',
                        textAlign: 'left',
                        width: '100%'
                      }}
                    >
                      <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'rgba(212, 168, 67, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <OnlineLogoIcon name={result.icon || 'file-text'} size={16} color="var(--gold)" />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{result.title}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{result.subtitle}</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 14 }}>
                  No results found for "{searchQuery}"
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Top Bar */}
      <header className={`topbar ${isScrolled ? 'scrolled' : ''}`} style={{ top: 0 }}>
        <div className="topbar-left">
          <button
            className={`btn btn-icon sidebar-toggle-btn ${sidebarOpen ? 'open' : ''}`}
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ display: 'none', zIndex: 10001, position: 'relative', width: 40, height: 40 }}
            id="sidebar-toggle"
          >
            <div className="toggle-icon menu-icon">
              <OnlineLogoIcon name="menu" size={24} />
            </div>
            <div className="toggle-icon close-icon">
              <OnlineLogoIcon name="x" size={24} />
            </div>
          </button>
          <style>{`
            @media (max-width: 1024px) { #sidebar-toggle { display: flex !important; } }
            .sidebar-toggle-btn .toggle-icon {
              position: absolute;
              top: 50%;
              left: 50%;
              transition: all 0.8s var(--ease-spring);
              pointer-events: none;
            }
            .sidebar-toggle-btn .menu-icon {
              transform: translate(-50%, -50%) rotate(0deg) scale(1);
              opacity: 1;
            }
            .sidebar-toggle-btn .close-icon {
              transform: translate(-50%, -50%) rotate(-90deg) scale(0);
              opacity: 0;
            }
            .sidebar-toggle-btn.open .menu-icon {
              transform: translate(-50%, -50%) rotate(90deg) scale(0);
              opacity: 0;
            }
            .sidebar-toggle-btn.open .close-icon {
              transform: translate(-50%, -50%) rotate(0deg) scale(1);
              opacity: 1;
            }
          `}</style>
          <h1 className="topbar-title">{currentPage?.label || 'Dashboard'}</h1>
        </div>
        <div className="topbar-right">
          <div className="topbar-search" style={{ position: 'relative' }}>
            <span>
              <OnlineLogoIcon name="search" size={16} color="var(--text-tertiary)" />
            </span>
            <input
              ref={searchInputRef}
              placeholder={t('search', language)}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if (searchQuery.trim()) setShowSearchResults(true); }}
              onBlur={() => setTimeout(() => setShowSearchResults(false), 200)}
              style={{ paddingRight: 40 }}
            />


            {showSearchResults && (
              <div
                className="animate-fade-in-up"
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 8,
                  background: 'rgba(255, 255, 255, 0.03)',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--glass-shadow-lg)',
                  zIndex: 1000,
                  overflow: 'hidden',
                  maxHeight: 400,
                  overflowY: 'auto',
                }}
              >
                {isSearching ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)' }}>
                    <div className="animate-spin" style={{ display: 'inline-block', width: 24, height: 24, border: '2px solid var(--gold)', borderTopColor: 'transparent', borderRadius: '50%' }} />
                  </div>
                ) : searchResults.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {searchResults.map((result) => (
                      <button
                        key={`${result.type}-${result.id}`}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setSearchQuery('');
                          setShowSearchResults(false);
                          router.push(result.url);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          padding: '12px 16px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          width: '100%',
                          textAlign: 'left',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(212, 168, 67, 0.1)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <span style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 4 }}>{result.type}</span>
                        <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>{result.title}</span>
                        <span style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>{result.subtitle}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-tertiary)', fontSize: 14 }}>
                    No results found for &quot;{searchQuery}&quot;
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }}>
            <button
              className="btn btn-icon"
              onClick={() => setShowNotifications(!showNotifications)}
            >
              <OnlineLogoIcon name="bell" size={20} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: 'absolute',
                    top: 4,
                    right: 4,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: 'var(--soft-red)',
                  }}
                />
              )}
            </button>
            {showNotifications && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: 320,
                  background: 'var(--card-bg)',
                  border: 'none',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'none',
                  zIndex: 100,
                  overflow: 'hidden',
                  backdropFilter: 'blur(16px)',
                }}
              >
                <div
                  style={{
                    padding: '16px',

                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Notifications</h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={markAllRead}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--gold)',
                        fontSize: 12,
                        cursor: 'pointer',
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: 300, overflowY: 'auto' }}>
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        padding: '24px',
                        textAlign: 'center',
                        color: 'var(--text-tertiary)',
                        fontSize: 14,
                      }}
                    >
                      No notifications
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: '12px 16px',

                          background: n.unread ? 'rgba(212, 168, 67, 0.05)' : 'transparent',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 14,
                            color: n.unread ? 'var(--text-primary)' : 'var(--text-secondary)',
                          }}
                        >
                          {n.message}
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>
                          {n.time}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>


      {/* Main Content */}
      <main className="page-admin" style={{ paddingTop: `calc(var(--topbar-height) + 28px)` }}>
        <div className="page-admin-content">{children}</div>
      </main>
    </div>
  );
}
