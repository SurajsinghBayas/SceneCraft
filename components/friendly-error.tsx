"use client";
import React from 'react';

export default function FriendlyError({
  message = "We couldn't create that just now.",
  hint = 'Please try again in a little while or tweak your prompt.',
}: {
  message?: string;
  hint?: string;
}) {
  return (
    <div className="mt-6 flex flex-col items-center text-center select-none">
      <div className="sweet">
        <div className="bubble" aria-hidden />
        <div className="heart" aria-hidden>❤</div>
      </div>
      <div className="mt-3 text-base md:text-lg font-medium">{message}</div>
      <div className="mt-1 text-sm text-text-muted">{hint}</div>
      <style jsx>{`
        .sweet {
          position: relative;
          width: 120px;
          height: 120px;
        }
        .bubble {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          background: radial-gradient(90px 90px at 35% 35%, rgba(236,72,153,0.18), rgba(99,102,241,0.14) 60%, rgba(14,165,233,0.12));
          box-shadow: 0 10px 30px rgba(59,130,246,0.20), inset 0 0 22px rgba(236,72,153,0.18);
          animation: float 4s ease-in-out infinite;
        }
        .heart {
          position: absolute;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          font-size: 28px;
          filter: drop-shadow(0 0 8px rgba(236,72,153,0.45));
          animation: beat 1.8s ease-in-out infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes beat {
          0%, 100% { transform: translate(-50%, -50%) scale(0.96); }
          30% { transform: translate(-50%, -50%) scale(1.06); }
          60% { transform: translate(-50%, -50%) scale(0.98); }
        }
      `}</style>
    </div>
  );
}
