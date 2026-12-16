import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sparkles,
  Repeat,
  MessageSquareQuote,
  CalendarDays,
  Lightbulb,
  History,
  X,
  Zap,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard },
      { label: 'Content Calendar', to: '/calendar', icon: CalendarDays },
      { label: 'Idea Vault', to: '/vault', icon: Lightbulb },
      { label: 'History', to: '/history', icon: History },
    ],
  },
  {
    title: 'AI Studio',
    items: [
      { label: 'Script Generator', to: '/scripts', icon: Sparkles },
      { label: 'Repurpose Content', to: '/repurpose', icon: Repeat },
      { label: 'Caption Generator', to: '/captions', icon: MessageSquareQuote },
    ],
  },
];

/**
 * Responsive sidebar navigation with dark SaaS styling and mobile drawer support.
 */
export function Sidebar({ isOpen, onClose }) {
  const { user, signOut } = useAuth();
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Creator';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/[0.08] bg-[#0b0b12] transition-transform duration-200 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="flex h-16 items-center justify-between border-b border-white/[0.06] px-5">
          <NavLink to="/" onClick={onClose} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-[0_0_18px_-3px_rgba(99,102,241,0.7)]">
              <Zap className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="font-display text-base font-bold tracking-tight text-white">
                CreatorOS
              </span>
              <span className="ml-1 rounded-md bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">
                AI
              </span>
            </div>
          </NavLink>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                {section.title}
              </p>
              <ul className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                            isActive
                              ? 'bg-gradient-to-r from-indigo-500/18 to-violet-500/10 text-white border border-indigo-500/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                              : 'text-zinc-400 border border-transparent hover:bg-white/[0.04] hover:text-zinc-100'
                          }`
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`h-4 w-4 transition-colors ${
                                isActive
                                  ? 'text-indigo-400'
                                  : 'text-zinc-500 group-hover:text-zinc-300'
                              }`}
                            />
                            <span>{item.label}</span>
                          </>
                        )}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom user profile & sign out */}
        <div className="border-t border-white/[0.06] p-3">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-indigo-500/30 to-violet-500/30 text-xs font-semibold text-indigo-200">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-zinc-100">{displayName}</p>
                <p className="truncate text-[11px] text-zinc-500">{user?.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] hover:text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
