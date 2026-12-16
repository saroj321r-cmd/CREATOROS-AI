import React from 'react';

/**
 * Reusable surface card with dark SaaS styling and subtle border.
 */
export function Card({ children, className = '', hover = false, ...props }) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.08] bg-[#11111a]/90 backdrop-blur-sm ${
        hover
          ? 'transition-all duration-200 hover:border-indigo-500/30 hover:bg-[#141422] hover:shadow-[0_0_30px_-12px_rgba(99,102,241,0.28)]'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
