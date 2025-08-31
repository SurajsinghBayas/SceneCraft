"use client";
import React from 'react';

export default function LoadingReactor({ message = 'Creating with love' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8">
      <div className="reactor" aria-label="Loading">
        <div className="ring ring-1" />
        <div className="ring ring-2" />
        <div className="ring ring-3" />
        <div className="core" />
        <div className="spark" />
      </div>
      <div className="mt-4 text-cyan-400 font-semibold text-lg tracking-wide">{message}</div>
      <style jsx>{`
        .reactor {
          position: relative;
          width: 112px;
          height: 112px;
          filter: drop-shadow(0 0 16px rgba(34, 211, 238, 0.35));
        }
        .ring {
          position: absolute;
          inset: 0;
          border-radius: 9999px;
          box-shadow: inset 0 0 24px rgba(56, 189, 248, 0.45), 0 0 18px rgba(56, 189, 248, 0.35);
          border: 2px solid rgba(59, 130, 246, 0.15);
        }
        .ring-1 { animation: spin 4s linear infinite; }
        .ring-2 { animation: spin-rev 6s linear infinite; transform: scale(0.8); }
        .ring-3 { animation: spin 8s linear infinite; transform: scale(0.6); }

        .core {
          position: absolute;
          top: 50%; left: 50%;
          width: 42px; height: 42px;
          transform: translate(-50%, -50%);
          border-radius: 9999px;
          background: radial-gradient(circle, rgba(165,243,252,0.95) 0%, rgba(56,189,248,0.85) 55%, rgba(14,165,233,0.7) 75%, rgba(2,132,199,0.2) 100%);
          box-shadow: 0 0 24px rgba(56, 189, 248, 0.8), 0 0 56px rgba(14, 165, 233, 0.45);
          animation: pulse 1.6s ease-in-out infinite;
        }

        .spark {
          position: absolute;
          top: 50%; left: 50%;
          width: 6px; height: 6px;
          border-radius: 9999px;
          background: #22d3ee;
          transform-origin: -36px 0;
          filter: drop-shadow(0 0 8px rgba(34, 211, 238, 0.95));
          animation: orbit 1.8s linear infinite;
        }

        @keyframes spin {
          0% { transform: rotate(0deg) scale(1); }
          100% { transform: rotate(360deg) scale(1); }
        }
        @keyframes spin-rev {
          0% { transform: rotate(0deg) scale(0.8); }
          100% { transform: rotate(-360deg) scale(0.8); }
        }
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(0.96); box-shadow: 0 0 18px rgba(56,189,248,0.7), 0 0 42px rgba(14,165,233,0.35); }
          50% { transform: translate(-50%, -50%) scale(1.06); box-shadow: 0 0 28px rgba(56,189,248,0.95), 0 0 64px rgba(14,165,233,0.55); }
        }
        @keyframes orbit {
          0% { transform: translate(-50%, -50%) rotate(0deg) translateX(36px); }
          100% { transform: translate(-50%, -50%) rotate(360deg) translateX(36px); }
        }
      `}</style>
    </div>
  );
}
