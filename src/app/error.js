'use client';
import { useEffect } from 'react';
import { Mail, AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log the error to an error reporting service if available
    console.error('Unhandled App Error:', error);
  }, [error]);

  const adminEmail = 'smconnect.admin@gmail.com'; // Replace with admin's official gmail
  const subject = encodeURIComponent('Bug Report: Unexpected Error in SM Connect');
  const errorMessage = error?.message || (typeof error === 'string' ? error : 'Unknown error occurred');
  const errorStack = error?.stack || '';
  const body = encodeURIComponent(`I encountered an unexpected error.\n\nError Details:\n${errorMessage}\n\nStack Trace:\n${errorStack}\n\nPlease investigate this issue.`);
  const mailtoLink = `mailto:${adminEmail}?subject=${subject}&body=${body}`;

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-var(--bg-primary)">
      <div className="glass-card max-w-lg w-full p-8 text-center animate-fade-in relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-red-500 shadow-[0_0_20px_var(--red-500)]" />
        
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-var(--text-primary) mb-3">
          Something went wrong
        </h1>
        <p className="text-var(--text-secondary) mb-8">
          We&apos;ve encountered an unexpected error. Please report this bug to the administrator so we can fix it immediately.
        </p>

        <div className="flex flex-col gap-4">
          <a
            href={mailtoLink}
            className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-var(--gold) text-white font-bold rounded-xl hover:bg-var(--gold-light) shadow-lg shadow-var(--gold-shadow) transition-all active:scale-95"
          >
            <Mail className="w-5 h-5" />
            <span>Report Bug to Admin</span>
          </a>
          
          <button
            onClick={() => reset()}
            className="flex items-center justify-center gap-2 w-full py-3 px-6 bg-var(--bg-secondary) text-var(--text-primary) font-semibold rounded-xl hover:bg-var(--bg-tertiary) transition-all active:scale-95"
          >
            <RefreshCw className="w-5 h-5" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    </div>
  );
}
