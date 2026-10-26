'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useApp } from '@/context/app-context';
import '@/app/css/auth.css';

export default function RegisterPage() {
  const router = useRouter();
  const { user, addToast } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    type: 'local',
    employment: 'employed',
    password: '',
    confirmPassword: '',
    agreeTerms: false,
  });
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();

    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    if (!emailRegex.test(form.email)) {
      addToast(
        {
          title: 'Invalid Email',
          message: 'Only official Gmail accounts (@gmail.com) are allowed',
        },
        'error',
      );
      return;
    }

    if (form.password !== form.confirmPassword) {
      addToast({ title: 'Invalid Input', message: 'Passwords do not match' }, 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      let data;
      try {
        data = await res.json();
      } catch (err) {
        // Handle non-JSON responses (like 502 Bad Gateway)
        addToast({ title: 'Server Error', message: `${res.status} ${res.statusText}` }, 'error');
        return;
      }

      if (res.ok && data.success) {
        setShowSuccessModal(true);
      } else {
        const errorMsg = data.error || 'Failed to register. Please check your information.';
        let title = 'Registration Error';
        if (errorMsg.toLowerCase().includes('already registered')) {
          title = 'Duplicate Account';
        }
        addToast({ title, message: errorMsg }, 'error');
      }
    } catch (error) {
      console.error('Registration failed:', error);
      addToast(
        { title: 'Network Error', message: error.message || 'Please try again later' },
        'error',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card-custom">
        <div
          className="auth-logo-custom"
          onClick={() =>
            router.push(
              user ? (user.role === 'admin' ? '/admin/dashboard' : '/member/dashboard') : '/',
            )
          }
          style={{ cursor: 'pointer', margin: '0 auto 6px', width: 48, height: 48 }}
        >
          <Image
            src="/logo.png"
            alt="SM"
            width={48}
            height={48}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
        <h1 className="auth-title-custom">
          Join SM Connect
        </h1>
        <p className="auth-subtitle-custom">
          {step === 1 ? 'Tell us about yourself' : 'Create your account'}
        </p>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
          {[1, 2].map((s) => (
            <div
              key={s}
              style={{
                flex: 1,
                height: 4,
                borderRadius: 'var(--radius-full)',
                background: s <= step ? 'var(--gold)' : 'var(--border-medium)',
                transition: 'background 0.3s',
              }}
            />
          ))}
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {step === 1 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Full Name
                  </label>
                  <input
                    className="auth-input-custom no-icon"
                    placeholder="Enter your full name"
                    value={form.fullName}
                    onChange={(e) => update('fullName', e.target.value)}
                    required
                  />
                </div>
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    className="auth-input-custom no-icon"
                    placeholder="+250 788 000 000"
                    value={form.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    required
                  />
                </div>
              </div>
              <div
                style={{
                  marginTop: '12px',
                }}
              >
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Email
                  </label>
                  <input
                    type="email"
                    className="auth-input-custom no-icon"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    required
                  />
                </div>
              </div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '8px',
                  marginTop: '12px',
                  marginBottom: '12px',
                }}
              >
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Membership
                  </label>
                  <select
                    className="auth-input-custom no-icon"
                    value={form.type}
                    onChange={(e) => update('type', e.target.value)}
                  >
                    <option value="local">Local</option>
                    <option value="diaspora">Diaspora</option>
                  </select>
                </div>
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Status
                  </label>
                  <select
                    className="auth-input-custom no-icon"
                    value={form.employment}
                    onChange={(e) => update('employment', e.target.value)}
                  >
                    <option value="employed">Employed</option>
                    <option value="student">Student</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <button
                  type="button"
                  className="btn btn-gold auth-submit-btn"
                  style={{ width: 200 }}
                  onClick={() => setStep(2)}
                >
                  Continue →
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Password
                  </label>
                  <input
                    type="password"
                    className="auth-input-custom no-icon"
                    placeholder="Create password"
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    required
                    minLength={6}
                  />
                </div>
                <div className="auth-input-group">
                  <label className="auth-label-custom">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    className="auth-input-custom no-icon"
                    placeholder="Confirm password"
                    value={form.confirmPassword}
                    onChange={(e) => update('confirmPassword', e.target.value)}
                    required
                  />
                </div>
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  fontSize: 'var(--text-sm)',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={form.agreeTerms}
                  onChange={(e) => update('agreeTerms', e.target.checked)}
                  required
                  style={{ accentColor: 'var(--gold)', marginTop: 3 }}
                />
                I agree to the Terms of Service and Privacy Policy of Shining Ministries
              </label>

              <div
                style={{
                  display: 'flex',
                  gap: '8px',
                  justifyContent: 'center',
                  marginTop: 12,
                  marginBottom: 12,
                }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ width: 160 }}
                  onClick={() => setStep(1)}
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="btn btn-gold auth-submit-btn"
                  style={{ width: 160 }}
                  disabled={loading || !form.agreeTerms}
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
                    'Create Account'
                  )}
                </button>
              </div>

              <div
                style={{
                  padding: '8px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(212, 168, 67, 0.08)',
                  border: 'none',
                  fontSize: '11px',
                  color: 'var(--text-secondary)',
                  textAlign: 'center',
                }}
              >
                ⏳ Account will be reviewed by an administrator before activation.
              </div>
            </>
          )}
        </form>

        <div className="auth-signup-container">
          Already have an account?
          <button
            className="btn btn-ghost btn-sm"
            style={{ marginLeft: 6 }}
            onClick={() => router.push('/login')}
          >
            Sign In
          </button>
        </div>
      </div>

      {showSuccessModal && (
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
                background: 'rgba(43,138,62,0.1)',
                color: 'var(--emerald)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto var(--space-md)',
                fontSize: 32,
              }}
            >
              ✓
            </div>
            <h3
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 'var(--text-xl)',
                marginBottom: 'var(--space-sm)',
              }}
            >
              Account Created Successfully
            </h3>
            <p
              style={{
                color: 'var(--text-secondary)',
                fontSize: 'var(--text-sm)',
                marginBottom: 'var(--space-lg)',
              }}
            >
              Your account has been created and is pending administrator review. You will be able to
              log in once your account is approved.
            </p>
            <button
              className="btn btn-ghost"
              style={{ width: '100%' }}
              onClick={() => router.push('/login')}
            >
              Go to Login
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
