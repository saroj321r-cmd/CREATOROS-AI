import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Lightbulb,
  CalendarDays,
  Repeat,
  MessageSquareQuote,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Plus,
  Loader2,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { StatCard } from '../components/ui/StatCard';
import { fetchDashboardSummary } from '../lib/db';

const PLATFORM_FILTERS = ['All', 'Instagram', 'YouTube', 'LinkedIn'];
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STUDIO_SHORTCUTS = [
  {
    title: 'AI Script Generator',
    description: 'Hook, body, and CTA tailored to your tone and audience.',
    to: '/scripts',
    icon: Sparkles,
    badge: 'Stage 3 · Gemini',
  },
  {
    title: 'Content Repurposing',
    description: 'Convert one core idea into Reels, Shorts & LinkedIn posts.',
    to: '/repurpose',
    icon: Repeat,
    badge: 'Stage 3 · Gemini',
  },
  {
    title: 'Caption & Hook Studio',
    description: 'Generate punchy captions, hashtag sets, and 5+ hook angles.',
    to: '/captions',
    icon: MessageSquareQuote,
    badge: 'Stage 3 · Gemini',
  },
];

/**
 * Main CreatorOS AI Dashboard view hydrated from Supabase.
 */
export function Dashboard() {
  const navigate = useNavigate();
  const [platformFilter, setPlatformFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ ideas: [], posts: [], generated: [] });

  useEffect(() => {
    let mounted = true;
    fetchDashboardSummary()
      .then((res) => {
        if (mounted) setData(res);
      })
      .catch(() => {
        // Handled gracefully with zeroed state
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const stats = useMemo(() => {
    const scriptsCount = data.generated.filter((g) => g.type === 'script').length;
    const repurposedCount = data.generated.filter((g) => g.type === 'repurpose').length;
    const ideasCount = data.ideas.length;
    const scheduledCount = data.posts.filter((p) => p.status === 'Scheduled').length;

    return [
      {
        id: 'scripts',
        icon: Sparkles,
        label: 'Scripts Generated',
        value: String(scriptsCount),
        subtext: 'saved in History',
        accent: 'indigo',
      },
      {
        id: 'ideas',
        icon: Lightbulb,
        label: 'Saved Ideas',
        value: String(ideasCount),
        subtext: 'in Idea Vault',
        accent: 'violet',
      },
      {
        id: 'scheduled',
        icon: CalendarDays,
        label: 'Scheduled Posts',
        value: String(scheduledCount),
        subtext: 'upcoming in Calendar',
        accent: 'emerald',
      },
      {
        id: 'repurposed',
        icon: Repeat,
        label: 'Repurposed Assets',
        value: String(repurposedCount),
        subtext: 'multi-format drafts',
        accent: 'amber',
      },
    ];
  }, [data]);

  const weeklyOutput = useMemo(() => {
    const orderedDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const counts = Object.fromEntries(
      orderedDays.map((d) => [d, { day: d, Instagram: 0, YouTube: 0, LinkedIn: 0 }])
    );

    const allItems = [...data.generated, ...data.posts, ...data.ideas];
    allItems.forEach((item) => {
      const dateStr = item.created_at || item.scheduled_for;
      if (!dateStr) return;
      const dayName = DAY_LABELS[new Date(dateStr).getDay()];
      if (counts[dayName] && counts[dayName][item.platform] !== undefined) {
        counts[dayName][item.platform] += 1;
      }
    });

    return orderedDays.map((d) => counts[d]);
  }, [data]);

  const getBarValue = (dayItem) => {
    if (platformFilter === 'All') {
      return dayItem.Instagram + dayItem.YouTube + dayItem.LinkedIn;
    }
    return dayItem[platformFilter] || 0;
  };

  const maxOutput = Math.max(...weeklyOutput.map(getBarValue), 1);
  const upcomingPosts = data.posts.slice(0, 3);
  const recentActivity = [
    ...data.ideas.map((i) => ({
      id: `idea-${i.id}`,
      action: 'Saved idea',
      title: i.title,
      time: new Date(i.created_at).toLocaleDateString(),
      createdAt: new Date(i.created_at).getTime(),
    })),
    ...data.posts.map((p) => ({
      id: `post-${p.id}`,
      action: `${p.status} post`,
      title: p.title,
      time: new Date(p.created_at).toLocaleDateString(),
      createdAt: new Date(p.created_at).getTime(),
    })),
    ...data.generated.map((g) => ({
      id: `gen-${g.id}`,
      action: `Generated ${g.type}`,
      title: g.topic,
      time: new Date(g.created_at).toLocaleDateString(),
      createdAt: new Date(g.created_at).getTime(),
    })),
  ]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      <Card className="relative overflow-hidden border-indigo-500/20 bg-gradient-to-br from-[#141426] via-[#11111a] to-[#0e0e16] p-6">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
              <Sparkles className="h-3.5 w-3.5" />
              CreatorOS Workspace
            </div>
            <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Turn one idea into a week of content.
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-zinc-400">
              Save ideas in your vault, schedule posts across Instagram, YouTube &amp; LinkedIn,
              and track your real publishing pipeline.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button onClick={() => navigate('/vault')}>
              <Plus className="h-4 w-4" />
              Save Idea
            </Button>
            <Button variant="secondary" onClick={() => navigate('/calendar')}>
              <CalendarDays className="h-4 w-4" />
              Schedule Post
            </Button>
          </div>
        </div>
      </Card>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard
            key={stat.id}
            icon={stat.icon}
            label={stat.label}
            value={loading ? '—' : stat.value}
            subtext={stat.subtext}
            accent={stat.accent}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <Card className="p-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Weekly Workspace Activity
                </h3>
                <p className="text-xs text-zinc-400">
                  Ideas, scheduled posts &amp; generated assets by day of week
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.03] p-1">
                {PLATFORM_FILTERS.map((platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => setPlatformFilter(platform)}
                    className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                      platformFilter === platform
                        ? 'bg-indigo-500 text-white shadow-sm'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {platform}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="mt-6 flex h-48 items-center justify-center text-zinc-500">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-indigo-400" />
                Loading activity...
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-7 items-end gap-3 h-48 pt-4">
                {weeklyOutput.map((item) => {
                  const value = getBarValue(item);
                  const heightPct = value === 0 ? 6 : Math.max(Math.round((value / maxOutput) * 100), 14);

                  return (
                    <div
                      key={item.day}
                      className="group flex h-full flex-col items-center justify-end gap-2"
                    >
                      <span className="text-[11px] font-medium text-zinc-400 opacity-0 transition-opacity group-hover:opacity-100">
                        {value}
                      </span>
                      <div className="relative flex w-full max-w-[44px] flex-1 items-end rounded-xl bg-white/[0.03] p-1">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-lg transition-all duration-300 ${
                            value === 0
                              ? 'bg-white/[0.06]'
                              : 'bg-gradient-to-t from-indigo-600/80 via-indigo-500 to-violet-400 group-hover:brightness-110'
                          }`}
                        />
                      </div>
                      <span className="text-xs font-medium text-zinc-500 group-hover:text-zinc-300">
                        {item.day}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                AI Content Studio
              </h3>
              <span className="text-xs text-zinc-500">Coming in Stage 3</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {STUDIO_SHORTCUTS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Card
                    key={tool.to}
                    hover
                    onClick={() => navigate(tool.to)}
                    className="group cursor-pointer p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-400" />
                    </div>
                    <h4 className="mt-4 font-display text-sm font-semibold text-white">
                      {tool.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      {tool.description}
                    </p>
                    <div className="mt-3">
                      <Badge>{tool.badge}</Badge>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Upcoming Schedule
              </h3>
              <button
                type="button"
                onClick={() => navigate('/calendar')}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                View all
              </button>
            </div>

            {upcomingPosts.length === 0 ? (
              <p className="mt-4 text-xs text-zinc-500">
                No posts scheduled yet. Add one in Content Calendar.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {upcomingPosts.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge>{item.platform}</Badge>
                      <Badge>{item.status}</Badge>
                    </div>
                    <p className="mt-2.5 text-sm font-medium text-zinc-100 leading-snug">
                      {item.title}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-500">
                      <Clock className="h-3.5 w-3.5" />
                      <span>{new Date(item.scheduled_for).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Recent Activity
              </h3>
              <button
                type="button"
                onClick={() => navigate('/history')}
                className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                History
              </button>
            </div>

            {recentActivity.length === 0 ? (
              <p className="mt-4 text-xs text-zinc-500">
                Your recent ideas, scheduled posts, and AI generations will appear here.
              </p>
            ) : (
              <div className="mt-4 space-y-3.5">
                {recentActivity.map((act) => (
                  <div key={act.id} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-zinc-400">
                        {act.action} · <span className="text-zinc-500">{act.time}</span>
                      </p>
                      <p className="truncate text-sm font-medium text-zinc-200">{act.title}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </section>
    </div>
  );
}
