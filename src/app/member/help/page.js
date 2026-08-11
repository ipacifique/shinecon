'use client';
import { useState } from 'react';
import { useApp } from '@/context/app-context';
import { OnlineLogoIcon } from '@/components/icons';

export default function MemberHelpPage() {
  const { user, addMessage, addToast } = useApp();
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      addToast('Please enter your message', 'error');
      return;
    }

    setIsSubmitting(true);
    
    // We use the existing addMessage function to send to admin
    const data = {
      from: user?.name || 'Anonymous',
      subject: 'Help Request',
      lastMessage: message.trim(),
      unread: true,
    };

    const result = await addMessage(data);
    setIsSubmitting(false);

    if (result) {
      addToast('Message sent to admin successfully', 'success');
      setMessage('');
    } else {
      addToast('Failed to send message. Please try again.', 'error');
    }
  };

  return (
    <div className="page-member-content">
      <div className="page-header animate-fade-in-up">
        <h1>Help & Support</h1>
        <p>Send a message to the administration team.</p>
      </div>

      <div className="glass-card animate-fade-in-up stagger-1" style={{ maxWidth: 600, margin: '0 auto', padding: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 'var(--space-lg)' }}>
          <div style={{
            width: 48, height: 48, borderRadius: '50%', background: 'rgba(212,168,67,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <OnlineLogoIcon name="life-buoy" size={24} color="#D4A843" />
          </div>
          <div>
            <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>How can we help?</h2>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>We usually respond within 24 hours.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <div className="input-group">
            <label className="input-label">Message</label>
            <textarea
              className="input"
              placeholder="Describe your issue or question in detail..."
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isSubmitting}
              required
              style={{ resize: 'vertical' }}
            />
          </div>
          <button 
            type="submit" 
            className="btn btn-gold" 
            style={{ width: '100%', marginTop: 'var(--space-sm)' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      </div>
    </div>
  );
}
