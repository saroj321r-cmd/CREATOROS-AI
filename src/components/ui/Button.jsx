import React from 'react';

const VARIANTS = {
  primary:
    'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-[0_0_20px_-6px_rgba(99,102,241,0.6)] hover:from-indigo-400 hover:to-violet-500 border border-indigo-400/20',
  secondary:
    'bg-white/[0.05] text-zinc-200 border border-white/[0.1] hover:bg-white/[0.09] hover:border-white/[0.18]',
  ghost: 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] border border-transparent',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm rounded-xl',
};

/**
 * Reusable action button with consistent SaaS variants.
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
