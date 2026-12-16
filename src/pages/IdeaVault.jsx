import React, { useEffect, useState } from 'react';
import { Plus, Search, Trash2, Pencil, Check, X, Lightbulb, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createIdea, deleteIdea, fetchIdeas, updateIdea } from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PLATFORMS = ['Instagram', 'YouTube', 'LinkedIn'];

/**
 * Idea Vault — create, search, filter, and delete user-owned content ideas in Supabase.
 */
export function IdeaVault() {
  const { user } = useAuth();
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('All');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tagsInput, setTagsInput] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const loadIdeas = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchIdeas();
      setIdeas(data);
    } catch (err) {
      setError(err.message || 'Failed to load ideas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIdeas();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    setSaving(true);
    setError('');
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const created = await createIdea({
        userId: user.id,
        title: title.trim(),
        description: description.trim(),
        platform,
        tags,
      });
      setIdeas((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setTagsInput('');
    } catch (err) {
      setError(err.message || 'Failed to save idea.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteIdea(id);
      setIdeas((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete idea.');
    }
  };

  const startEdit = (idea) => {
    setEditingId(idea.id);
    setEditTitle(idea.title);
    setEditDescription(idea.description || '');
  };

  const handleSaveEdit = async (id) => {
    if (!editTitle.trim()) return;
    setError('');
    try {
      const updated = await updateIdea(id, {
        title: editTitle.trim(),
        description: editDescription.trim(),
      });
      setIdeas((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
    } catch (err) {
      setError(err.message || 'Failed to update idea.');
    }
  };

  const filtered = ideas.filter((item) => {
    const matchesPlatform = platformFilter === 'All' || item.platform === platformFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (item.description || '').toLowerCase().includes(q) ||
      (item.tags || []).some((t) => t.toLowerCase().includes(q));
    return matchesPlatform && matchesSearch;
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add Idea Form */}
      <Card className="p-6 lg:col-span-4 h-fit">
        <h2 className="font-display text-base font-semibold text-white">Add New Idea</h2>
        <p className="mt-1 text-xs text-zinc-400">Save raw content sparks to your private vault.</p>

        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Idea Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., 3 AI tools for solo creators"
              className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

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
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Notes</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key angle, hook idea, or bullet points..."
              className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Tags (comma-separated)
            </label>
            <input
              type="text"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="ai, workflow, hooks"
              className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
            />
          </div>

          <Button type="submit" disabled={saving} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Save to Vault
          </Button>
        </form>
      </Card>

      {/* Ideas List */}
      <div className="space-y-4 lg:col-span-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2">
            <Search className="h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search saved ideas or tags..."
              className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.03] p-1">
            {['All', ...PLATFORMS].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatformFilter(p)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  platformFilter === p ? 'bg-indigo-500 text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Card className="flex items-center gap-2 border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="flex items-center justify-center p-12 text-zinc-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
            Loading your ideas...
          </Card>
        ) : filtered.length === 0 ? (
          <Card className="p-10 text-center">
            <Lightbulb className="mx-auto h-8 w-8 text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-200">No ideas found</p>
            <p className="mt-1 text-xs text-zinc-500">
              Add your first content idea using the form on the left.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {filtered.map((idea) => (
              <Card key={idea.id} hover className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge>{idea.platform}</Badge>
                    <div className="flex items-center gap-1">
                      {editingId === idea.id ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(idea.id)}
                            className="rounded-lg p-1.5 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                            aria-label="Save idea changes"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.08] cursor-pointer"
                            aria-label="Cancel editing"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => startEdit(idea)}
                            className="rounded-lg p-1.5 text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200 cursor-pointer"
                            aria-label="Edit idea"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(idea.id)}
                            className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                            aria-label="Delete idea"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {editingId === idea.id ? (
                    <div className="mt-3 space-y-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 text-xs text-zinc-200 focus:border-indigo-500/50 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <>
                      <h3 className="mt-3 font-display text-sm font-semibold text-white">
                        {idea.title}
                      </h3>
                      {idea.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                          {idea.description}
                        </p>
                      )}
                    </>
                  )}
                </div>

                {idea.tags?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {idea.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-zinc-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
