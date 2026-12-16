import React from 'react';

const VARIANT_STYLES = {
  Instagram: 'bg-pink-500/10 text-pink-300 border-pink-500/20',
  YouTube: 'bg-red-500/10 text-red-300 border-red-500/20',
  LinkedIn: 'bg-sky-500/10 text-sky-300 border-sky-500/20',
  Scheduled: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
  Draft: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
  Published: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20',
  default: 'bg-white/[0.06] text-zinc-300 border-white/[0.1]',
};

/**
 * Compact status or platform pill badge.
 */
export function Badge({ children, variant, className = '' }) {
  const key = variant || (typeof children === 'string' ? children : 'default');
  const style = VARIANT_STYLES[key] || VARIANT_STYLES.default;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${style} ${className}`}
    >
      {children}
    </span>
  );
}
