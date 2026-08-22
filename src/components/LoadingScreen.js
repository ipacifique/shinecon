'use client';

import ParticlesBackground from './ParticlesBackground';
import { OnlineLogoIcon } from './icons';

export default function LoadingScreen() {
  return (
    <div className="splash-container">
      <style>{`
        .splash-container {
          position: fixed;
          inset: 0;
          background: var(--bg-primary, #0A0A0E);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          z-index: 9999;
          font-family: 'Inter', -apple-system, sans-serif;
        }

        @keyframes spinThorns {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }

        .splash-card {
          width: 90%;
          max-width: 400px;
          background: var(--glass-bg, rgba(15, 15, 20, 0.7));
          backdrop-filter: blur(40px);
          -webkit-backdrop-filter: blur(40px);
          border: var(--glass-border, 1px solid transparent);
          border-radius: 32px;
          padding: 40px 24px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          position: relative;
          z-index: 10;
          animation: cardEntrance 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
          box-shadow: var(--glass-shadow-lg, none);
        }

        @keyframes cardEntrance {
          0% { transform: translateY(20px); opacity: 0; }
          100% { transform: translateY(0); opacity: 1; }
        }

        .logo-circle {
          width: 64px;
          height: 64px;
          margin-bottom: 24px;
          position: relative;
        }

        .thorns-bg {
          position: absolute;
          top: 50%;
          left: 50%;
          width: 180%;
          height: 180%;
          transform: translate(-50%, -50%);
          object-fit: contain;
          opacity: 0.8;
          z-index: 0;
          animation: spinThorns 60s linear infinite;
        }

        .title-text {
          font-size: 24px;
          font-weight: 700;
          color: var(--gold, #D4A843);
          margin-bottom: 32px;
          letter-spacing: 0.5px;
        }

        .loading-spinner {
          width: 32px;
          height: 32px;
          border: 3px solid rgba(212, 168, 67, 0.2);
          border-top-color: var(--gold, #D4A843);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <ParticlesBackground />

      <div className="splash-card">
        <div className="logo-circle">
          <img src="/thorns.png" alt="Thorns" className="thorns-bg" />
        </div>
        
        <h1 className="title-text">Shining Ministries</h1>
        
        <div className="loading-spinner" />
      </div>
    </div>
  );
}
