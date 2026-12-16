import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquareQuote,
  Plus,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  BookmarkPlus,
  CheckCircle2,
  Trash2,
  Hash,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createGeneratedContent,
  deleteGeneratedContent,
  fetchSavedCaptions,
} from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PLATFORMS = ['Instagram', 'YouTube', 'LinkedIn'];
const TONES = ['Engaging', 'Educational', 'Bold & Direct', 'Storytelling', 'Professional'];

/**
 * Caption & Hook Generator — generates an engaging caption, hashtag groups, and
 * 3 hook variations via /api/generate-caption and persists to Supabase (`generated_contents`).
 */
export function CaptionGenerator() {
  const { user } = useAuth();
  const topicInputRef = useRef(null);

  const [formOpen, setFormOpen] = useState(false);
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Engaging');
  const [keywords, setKeywords] = useState('');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [savedCaptions, setSavedCaptions] = useState([]);
  const [loadingSaved, setLoadingSaved] = useState(true);
  const [savedError, setSavedError] = useState('');

  useEffect(() => {
    if (!user?.id) {
      setLoadingSaved(false);
      return;
    }

    let mounted = true;
    setLoadingSaved(true);
    setSavedError('');

    fetchSavedCaptions(user.id)
      .then((rows) => {
        if (mounted) setSavedCaptions(rows);
      })
      .catch((err) => {
        if (mounted) setSavedError(err.message || 'Failed to load saved captions.');
      })
      .finally(() => {
        if (mounted) setLoadingSaved(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const handleNewCaption = () => {
    setFormOpen(true);
    setTopic('');
    setKeywords('');
    setResult(null);
    setSaved(false);
    setError('');
    setTimeout(() => topicInputRef.current?.focus(), 0);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic or content description.');
      return;
    }

    setGenerating(true);
    setError('');
    setSaved(false);

    try {
      const res = await fetch('/api/generate-caption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          platform,
          tone,
          keywords: keywords.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to generate caption.');
      }

      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to generate caption.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToSupabase = async () => {
    if (!result || !user) return;
    setSaving(true);
    setError('');
    try {
      const created = await createGeneratedContent({
        userId: user.id,
        type: 'caption',
        topic: topic.trim(),
        platform,
        tone,
        audience: keywords.trim() || 'Creators',
        content: {
          keywords: keywords.trim(),
          hooks: result.hooks,
          caption: result.caption,
          hashtagGroups: result.hashtagGroups,
        },
      });
      setSavedCaptions((prev) => [created, ...prev]);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save caption to Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const nicheTags = (result.hashtagGroups?.niche || []).join(' ');
    const broadTags = (result.hashtagGroups?.broad || []).join(' ');
    const text = [
      `HOOK VARIATIONS:\n${(result.hooks || []).map((h, i) => `${i + 1}. ${h}`).join('\n')}`,
      `\nCAPTION:\n${result.caption}`,
      nicheTags ? `\nNICHE HASHTAGS:\n${nicheTags}` : '',
      broadTags ? `\nBROAD HASHTAGS:\n${broadTags}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLoadSaved = (item) => {
    setFormOpen(true);
    setTopic(item.topic || '');
    setPlatform(item.platform || 'Instagram');
    setTone(item.tone || 'Engaging');
    setKeywords(item.content?.keywords || '');
    setResult({
      hooks: Array.isArray(item.content?.hooks) ? item.content.hooks : [],
      caption: item.content?.caption || '',
      hashtagGroups: item.content?.hashtagGroups || { niche: [], broad: [] },
    });
    setSaved(true);
    setError('');
  };

  const handleDeleteSaved = async (id) => {
    setSavedError('');
    try {
      await deleteGeneratedContent(id);
      setSavedCaptions((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setSavedError(err.message || 'Failed to delete saved caption.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with New Caption button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Caption &amp; Hook Studio
          </h2>
          <p className="text-xs text-zinc-400">
            Generate scroll-stopping hook variations, engaging captions, and hashtag groups with Gemini.
          </p>
        </div>

        <Button type="button" onClick={handleNewCaption}>
          <Plus className="h-4 w-4" />
          New Caption
        </Button>
      </div>

      {formOpen && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form */}
          <Card className="p-6 lg:col-span-5 h-fit">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Caption Parameters
              </h3>
              <Badge>Gemini AI</Badge>
            </div>

            <form onSubmit={handleGenerate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Topic / Content Description *
                </label>
                <textarea
                  ref={topicInputRef}
                  rows={3}
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Behind-the-scenes reel showing my Notion + AI content workflow"
                  className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Platform
                  </label>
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
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Tone
                  </label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
                  >
                    {TONES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Keywords (comma-separated)
                </label>
                <input
                  type="text"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  placeholder="ai, creator workflow, productivity"
                  className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
                />
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" disabled={generating} className="w-full py-2.5">
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Caption...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Caption &amp; Hooks
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Generated Output */}
          <div className="lg:col-span-7">
            {!result && !generating ? (
              <Card className="flex h-full min-h-[300px] flex-col items-center justify-center p-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                  <MessageSquareQuote className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  Ready to craft your caption
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-zinc-400">
                  Describe your post, choose a platform and tone, and generate 3 hook variations,
                  an engaging caption, and hashtag groups.
                </p>
              </Card>
            ) : generating ? (
              <Card className="flex h-full min-h-[300px] flex-col items-center justify-center p-10 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                <p className="mt-3 text-sm font-medium text-zinc-200">
                  Writing hooks &amp; caption for {platform}...
                </p>
              </Card>
            ) : (
              <Card className="space-y-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div className="flex items-center gap-2">
                    <Badge>{platform}</Badge>
                    <Badge>{tone}</Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={handleCopyAll}>
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copied ? 'Copied' : 'Copy'}
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      disabled={saving || saved}
                      onClick={handleSaveToSupabase}
                    >
                      {saving ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : saved ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <BookmarkPlus className="h-3.5 w-3.5" />
                      )}
                      {saved ? 'Saved' : 'Save Caption'}
                    </Button>
                  </div>
                </div>

                {/* 3 Hook Variations */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                    3 Hook Variations
                  </p>
                  <ol className="mt-2.5 space-y-2">
                    {(result.hooks || []).map((hook, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3 text-sm text-zinc-100"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-xs font-semibold text-indigo-300">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed">{hook}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Engaging Caption */}
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Engaging Caption
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                    {result.caption}
                  </p>
                </div>

                {/* Hashtag Groups */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <Hash className="h-3.5 w-3.5 text-indigo-400" />
                      Niche Hashtags
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(result.hashtagGroups?.niche || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs text-indigo-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      <Hash className="h-3.5 w-3.5 text-violet-400" />
                      Broad Hashtags
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(result.hashtagGroups?.broad || []).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Saved Captions Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Saved Captions</h3>
            <p className="text-xs text-zinc-400">
              Captions and hooks saved to your account.
            </p>
          </div>
          <Badge>{savedCaptions.length} saved</Badge>
        </div>

        {savedError && (
          <Card className="flex items-center gap-2 border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{savedError}</span>
          </Card>
        )}

        {loadingSaved ? (
          <Card className="flex items-center justify-center p-10 text-zinc-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
            Loading saved captions...
          </Card>
        ) : savedCaptions.length === 0 ? (
          <Card className="p-8 text-center">
            <MessageSquareQuote className="mx-auto h-7 w-7 text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-200">No saved captions yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Click New Caption above to generate and save your first caption package.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedCaptions.map((item) => (
              <Card key={item.id} hover className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge>{item.platform}</Badge>
                      {item.tone && <Badge>{item.tone}</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(item.id)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      aria-label="Delete saved caption"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h4 className="mt-3 font-display text-sm font-semibold text-white">
                    {item.topic}
                  </h4>

                  {item.content?.caption && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {item.content.caption}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <span className="text-[11px] text-zinc-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleLoadSaved(item)}
                  >
                    Open Caption
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
