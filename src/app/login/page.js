'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useApp } from '@/context/app-context';
import { OnlineLogoIcon } from '@/components/icons';
import '@/app/css/auth.css';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, addToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [incorrectPassword, setIncorrectPassword] = useState(false);

  const handleLogoClick = () => {
    if (user) {
      router.push(user.role === 'admin' ? '/admin/dashboard' : '/member/dashboard');
    } else {
      router.push('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);

    if (result.success) {
      addToast('Welcome back! God bless you.', 'success');
      router.push(result.role === 'admin' ? '/admin/dashboard' : '/member/dashboard');
    } else {
      setLoading(false);
      if (result.error === 'Account is pending approval or suspended') {
        setShowReviewModal(true);
      } else {
        if (result.error === 'Incorrect password') {
          setIncorrectPassword(true);
        }
        addToast(result.error, 'error');
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-custom">
        <div className="auth-logo-custom" onClick={handleLogoClick} style={{ cursor: 'pointer' }}>
          <Image
            src="/logo.png"
            alt="SM"
            width={48}
            height={48}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>


        <p className="auth-subtitle-custom">Sign in to SM Connect</p>

        <form onSubmit={handleSubmit}>
          <div className="auth-input-group">
            <label className="auth-label-custom">Email</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {email.length > 0 ? (
                    <>
                      <path d="M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z"></path>
                      <path d="m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10"></path>
                    </>
                  ) : (
                    <>
                      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                      <polyline points="22,6 12,13 2,6"></polyline>
                    </>
                  )}
                </svg>
              </span>
              <input
                type="email"
                className="auth-input-custom"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-input-group">
            <label className="auth-label-custom">Password</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  {password.length > 0 ? (
                    <path d="M7 11V7a5 5 0 0 1 9.9-1"></path>
                  ) : (
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                  )}
                </svg>
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                className="auth-input-custom"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setIncorrectPassword(false);
                }}
                required
                style={{ paddingRight: 44 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: 16,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-tertiary)',
                  cursor: 'pointer',
                  display: 'flex',
                  padding: 0,
                }}
              >
                {showPassword ? (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                    <line x1="1" y1="1" x2="23" y2="23"></line>
                  </svg>
                ) : (
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="auth-options">
            <label className="auth-checkbox-label">
              <input type="checkbox" className="auth-checkbox" />
              Remember me
            </label>
            <span
              onClick={() => router.push('/forgot-password')}
              className="auth-forgot"
              style={{ cursor: 'pointer' }}
            >
              Forgot password?
            </span>
          </div>

          <div className="auth-submit-wrapper" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: 12 }}>
            <button
              type="submit"
              className="btn btn-ghost"
              style={{ width: 160 }}
              disabled={loading || incorrectPassword}
            >
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="animate-spin"
                    style={{
                      display: 'inline-block',
                      width: 14,
                      height: 14,
                      border: 'none',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                    }}
                  />
                  Wait...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>

        <div className="auth-signup-container">
          Don&apos;t have an account?
          <button
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: 6 }}
            onClick={() => router.push('/register')}
          >
            Sign Up
          </button>
        </div>
      </div>

      {showReviewModal && (
        <div className="modal-overlay" style={{ zIndex: 9999 }}>
          <div
            className="modal animate-scale-in"
            style={{ maxWidth: 400, textAlign: 'center', padding: 'var(--space-xl)' }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(212,168,67,0.1)',
                color: 'var(--gold)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-md)',
                fontSize: 32,
              }}
            >
              ⏳
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 'var(--text-xl)',
                marginBottom: 'var(--space-sm)',
              }}
            >
              Account Under Review
            </h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-sm)',
                marginBottom: 'var(--space-lg)',
              }}
            >
              Your account is still pending administrator approval. Please wait until your account
              is reviewed to sign in.
            </p>
            <button
              className="btn btn-ghost"
              style={{ width: '100%' }}
              onClick={() => setShowReviewModal(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
