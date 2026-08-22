'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useApp } from '@/context/app-context';
import { useEffect, useState } from 'react';
import {
  IconHome,
  IconGive,
  IconTarget,
  IconClipboard,
  IconMegaphone,
  IconSparkles,
  IconUser,
  OnlineLogoIcon,
} from '@/components/icons';
import { t } from '@/lib/i18n';
import LoadingScreen from '@/components/LoadingScreen';

const NAV_ITEMS = [
  { href: '/member/dashboard', icon: <IconHome size={20} />, label: 'Home' },
  { href: '/member/campaigns', icon: <IconTarget size={20} />, label: 'Campaigns' },
  { href: '/member/attendance', icon: <IconClipboard size={20} />, label: 'Attendance' },
  { href: '/member/announcements', icon: <IconMegaphone size={20} />, label: 'Announcements' },
  { href: '/member/ai', icon: <IconSparkles size={20} />, label: 'Help' },
];

export default function MemberLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, toasts, logout, language, settings } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      document.documentElement.style.setProperty('--nav-scroll', `${window.scrollY}px`);
    };
    const handleResize = () => {
      if (window.innerWidth > 1100 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (isInitialized && !user) router.push('/login');
  }, [user, isInitialized, router]);

  if (!isInitialized || !user) return <LoadingScreen />;

  return (
    <div
      className="page-member"
      style={{ background: '#0A0A0E', minHeight: '100vh', color: '#FFFFFF' }}
    >
      {/* Top Navigation Bar */}
      <header className={`member-top-nav ${isScrolled ? 'scrolled' : ''}`}>

        <div className="member-brand">
          <button
            className={`btn btn-secondary btn-icon mobile-toggle-btn ${mobileMenuOpen ? 'open' : ''}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{ position: 'relative', width: 36, height: 36, padding: 0 }}
          >
            <div className="toggle-icon menu-icon">
              <OnlineLogoIcon name="menu" size={20} />
            </div>
            <div className="toggle-icon close-icon">
              <OnlineLogoIcon name="x" size={20} />
            </div>
          </button>
        </div>

        {/* Desktop Nav Links */}
        <nav className="member-nav-links">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              className={`member-nav-item ${pathname === item.href ? 'active' : ''}`}
              onClick={() => router.push(item.href)}
            >
              <span>{item.icon}</span>
              <span className="nav-label">
                {t(item.label.toLowerCase().replace(' ', '_'), language)}
              </span>
            </button>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="member-nav-right">
          <div
            className="avatar-circle"
            onClick={() => router.push('/member/profile')}
            title="View Profile"
            style={{
              width: 32,
              height: 32,
              fontSize: 14,
              cursor: 'pointer',
              background: user?.photo
                ? `url("${user.photo}") center/cover`
                : `url("/logo.png") center/cover`,
              border: 'none',
              transition: 'border-color 0.2s',
              color: '#fff',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 'bold',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#D4A843')}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'transparent')}
          />
        </div>
      </header>

      {/* Mobile Drawer */}
      <>
        <div
          className={`mobile-nav-overlay ${mobileMenuOpen ? 'mobile-open' : ''}`}
          onClick={() => setMobileMenuOpen(false)}
        />
        <div className={`mobile-nav-drawer ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.href}
              className={`member-nav-item ${pathname === item.href ? 'active' : ''}`}
              onClick={() => {
                router.push(item.href);
                setMobileMenuOpen(false);
              }}
              style={{ width: '100%', justifyContent: 'flex-start', padding: '12px 16px' }}
            >
              <span style={{ fontSize: 18 }}>{item.icon}</span>
              <span style={{ fontSize: 15 }}>
                {t(item.label.toLowerCase().replace(' ', '_'), language)}
              </span>
            </button>
          ))}
          <div style={{ height: 1, background: 'var(--border-light)', margin: '8px 0' }} />
          <button
            className="member-nav-item"
            onClick={() => {
              logout();
            }}
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              padding: '12px 16px',
              color: 'var(--soft-red)',
            }}
          >
            <span style={{ fontSize: 18 }}>
              <OnlineLogoIcon name="log-out" size={20} />
            </span>
            <span style={{ fontSize: 15 }}>Logout</span>
          </button>
        </div>
      </>

      {/* Main Content */}
      <main className="member-main">{children}</main>
    </div>
  );
}
