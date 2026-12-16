import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu, Search, Plus } from 'lucide-react';
import { Button } from '../ui/Button';

const ROUTE_TITLES = {
  '/': { title: 'Dashboard', subtitle: 'Overview of your content pipeline & studio' },
  '/scripts': { title: 'AI Script Generator', subtitle: 'Craft high-retention scripts with hooks & CTAs' },
  '/repurpose': { title: 'Content Repurposing', subtitle: 'Turn one core idea into multi-platform assets' },
  '/captions': { title: 'Caption Generator', subtitle: 'Generate scroll-stopping hooks, captions & hashtags' },
  '/calendar': { title: 'Content Calendar', subtitle: 'Plan, schedule and track upcoming posts' },
  '/vault': { title: 'Idea Vault', subtitle: 'Capture, tag and organize your best content ideas' },
  '/history': { title: 'History', subtitle: 'Revisit and reuse previously generated AI outputs' },
};

/**
 * Top navigation bar with mobile drawer toggle, page heading, and quick CTA.
 */
export function TopBar({ onOpenMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const meta = ROUTE_TITLES[location.pathname] || ROUTE_TITLES['/'];

  const handleQuickSearch = (e) => {
    if (e.key === 'Enter' && e.currentTarget.value.trim()) {
      navigate('/vault');
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/[0.06] bg-[#09090f]/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMenu}
          className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2 text-zinc-300 hover:bg-white/[0.07] hover:text-white lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display truncate text-base font-semibold text-white sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-zinc-500 sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-zinc-400 md:flex w-56 focus-within:border-indigo-500/40 focus-within:text-zinc-200 transition-colors">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            type="text"
            onKeyDown={handleQuickSearch}
            placeholder="Jump to Idea Vault..."
            className="w-full bg-transparent text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
          />
        </div>

        <Button
          size="sm"
          onClick={() => navigate('/scripts', { state: { reset: Date.now() } })}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">New AI Script</span>
          <span className="sm:hidden">New</span>
        </Button>
      </div>
    </header>
  );
}
