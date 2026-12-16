import React, { useEffect, useState } from 'react';
import { CalendarDays, Plus, Trash2, Loader2, AlertCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createScheduledPost,
  deleteScheduledPost,
  fetchScheduledPosts,
  updateScheduledPost,
} from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PLATFORMS = ['Instagram', 'YouTube', 'LinkedIn'];
const STATUSES = ['Draft', 'Scheduled', 'Published'];

/**
 * Content Calendar — schedule, update status, and delete posts in Supabase.
 */
export function ContentCalendar() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [format, setFormat] = useState('Reel');
  const [scheduledFor, setScheduledFor] = useState('');
  const [status, setStatus] = useState('Scheduled');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchScheduledPosts();
        setPosts(data);
      } catch (err) {
        setError(err.message || 'Failed to load scheduled posts.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim() || !scheduledFor) return;

    setSaving(true);
    setError('');
    try {
      const created = await createScheduledPost({
        userId: user.id,
        title: title.trim(),
        platform,
        format: format.trim() || 'Post',
        scheduledFor: new Date(scheduledFor).toISOString(),
        status,
      });
      setPosts((prev) =>
        [...prev, created].sort(
          (a, b) => new Date(a.scheduled_for) - new Date(b.scheduled_for)
        )
      );
      setTitle('');
      setScheduledFor('');
    } catch (err) {
      setError(err.message || 'Failed to schedule post.');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    setError('');
    try {
      const updated = await updateScheduledPost(id, { status: nextStatus });
      setPosts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteScheduledPost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete post.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Schedule Form */}
      <Card className="p-6 lg:col-span-4 h-fit">
        <h2 className="font-display text-base font-semibold text-white">Schedule Content</h2>
        <p className="mt-1 text-xs text-zinc-400">Plan upcoming Reels, Shorts, and LinkedIn posts.</p>

        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Post Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 5 Hooks That Double Watch Time"
              className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Format</label>
              <input
                type="text"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                placeholder="Reel / Short"
                className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Publish Date &amp; Time *
            </label>
            <input
              type="datetime-local"
              required
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Add to Calendar
          </Button>
        </form>
      </Card>

      {/* Scheduled List */}
      <div className="space-y-4 lg:col-span-8">
        {error && (
          <Card className="flex items-center gap-2 border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="flex items-center justify-center p-12 text-zinc-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
            Loading schedule...
          </Card>
        ) : posts.length === 0 ? (
          <Card className="p-10 text-center">
            <CalendarDays className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-200">No scheduled posts yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Use the form on the left to schedule your first piece of content.
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <Card
                key={post.id}
                hover
                className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{post.platform}</Badge>
                    <Badge>{post.status}</Badge>
                    <span className="text-xs text-zinc-500">{post.format}</span>
                  </div>
                  <h3 className="mt-2 truncate font-display text-sm font-semibold text-white">
                    {post.title}
                  </h3>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{new Date(post.scheduled_for).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <select
                    value={post.status}
                    onChange={(e) => handleStatusChange(post.id, e.target.value)}
                    className="rounded-lg border border-white/[0.1] bg-[#11111a] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-500/50 focus:outline-none"
                    aria-label="Update post status"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                    aria-label="Delete scheduled post"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
