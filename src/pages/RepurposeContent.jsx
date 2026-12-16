import React, { useEffect, useRef, useState } from 'react';
import {
  Repeat,
  Plus,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  BookmarkPlus,
  CheckCircle2,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createGeneratedContent,
  deleteGeneratedContent,
  fetchSavedRepurposes,
} from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const SOURCE_PLATFORMS = ['YouTube', 'Instagram', 'LinkedIn', 'Blog / Newsletter', 'Podcast / Video'];
const TARGET_PLATFORMS = ['Instagram', 'YouTube', 'LinkedIn'];
const TONES = ['Engaging', 'Educational', 'Bold & Direct', 'Storytelling', 'Professional'];

/**
 * Content Repurposing Studio — converts original content into platform-native
 * Instagram, YouTube Shorts, and LinkedIn posts via /api/repurpose-content
 * and persists results to Supabase (`generated_contents`).
 */
export function RepurposeContent() {
  const { user } = useAuth();
  const contentInputRef = useRef(null);

  const [formOpen, setFormOpen] = useState(false);
  const [originalContent, setOriginalContent] = useState('');
  const [sourcePlatform, setSourcePlatform] = useState('YouTube');
  const [targetPlatforms, setTargetPlatforms] = useState(['Instagram', 'YouTube', 'LinkedIn']);
  const [tone, setTone] = useState('Engaging');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const [savedItems, setSavedItems] = useState([]);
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

    fetchSavedRepurposes(user.id)
      .then((rows) => {
        if (mounted) setSavedItems(rows);
      })
      .catch((err) => {
        if (mounted) setSavedError(err.message || 'Failed to load saved repurposes.');
      })
      .finally(() => {
        if (mounted) setLoadingSaved(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const handleNewRepurpose = () => {
    setFormOpen(true);
    setOriginalContent('');
    setTargetPlatforms(['Instagram', 'YouTube', 'LinkedIn']);
    setResult(null);
    setSaved(false);
    setError('');
    setTimeout(() => contentInputRef.current?.focus(), 0);
  };

  const toggleTargetPlatform = (platform) => {
    setTargetPlatforms((prev) =>
      prev.includes(platform) ? prev.filter((p) => p !== platform) : [...prev, platform]
    );
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!originalContent.trim()) {
      setError('Please enter the original content you want to repurpose.');
      return;
    }
    if (targetPlatforms.length === 0) {
      setError('Select at least one target platform.');
      return;
    }

    setGenerating(true);
    setError('');
    setSaved(false);

    try {
      const res = await fetch('/api/repurpose-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalContent: originalContent.trim(),
          sourcePlatform,
          targetPlatforms,
          tone,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to repurpose content.');
      }

      setResult(data);
    } catch (err) {
      setError(err.message || 'Unable to repurpose content.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToSupabase = async () => {
    if (!result || !user) return;
    setSaving(true);
    setError('');
    try {
      const summaryTopic = originalContent.trim().slice(0, 120);
      const created = await createGeneratedContent({
        userId: user.id,
        type: 'repurpose',
        topic: summaryTopic,
        platform: targetPlatforms[0] || sourcePlatform,
        tone,
        audience: sourcePlatform,
        content: {
          originalContent: originalContent.trim(),
          sourcePlatform,
          targetPlatforms,
          outputs: result,
        },
      });
      setSavedItems((prev) => [created, ...prev]);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save repurposed content to Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (key, text) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 2000);
  };

  const handleCopyAll = async () => {
    if (!result) return;
    const sections = [
      result.instagram ? `INSTAGRAM:\n${result.instagram}` : '',
      result.youtube ? `YOUTUBE SHORTS:\n${result.youtube}` : '',
      result.linkedin ? `LINKEDIN:\n${result.linkedin}` : '',
    ]
      .filter(Boolean)
      .join('\n\n---\n\n');

    await handleCopy('all', sections);
  };

  const handleLoadSaved = (item) => {
    setFormOpen(true);
    setOriginalContent(item.content?.originalContent || item.topic || '');
    setSourcePlatform(item.content?.sourcePlatform || 'YouTube');
    setTargetPlatforms(
      Array.isArray(item.content?.targetPlatforms)
        ? item.content.targetPlatforms
        : ['Instagram', 'YouTube', 'LinkedIn']
    );
    setTone(item.tone || 'Engaging');
    setResult(item.content?.outputs || null);
    setSaved(true);
    setError('');
  };

  const handleDeleteSaved = async (id) => {
    setSavedError('');
    try {
      await deleteGeneratedContent(id);
      setSavedItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setSavedError(err.message || 'Failed to delete saved repurpose.');
    }
  };

  const outputEntries = result
    ? [
        { key: 'instagram', label: 'Instagram', subtitle: 'Reel Script & Caption', text: result.instagram },
        { key: 'youtube', label: 'YouTube', subtitle: 'YouTube Shorts Script', text: result.youtube },
        { key: 'linkedin', label: 'LinkedIn', subtitle: 'LinkedIn Post', text: result.linkedin },
      ].filter((entry) => Boolean(entry.text))
    : [];

  return (
    <div className="space-y-6">
      {/* Header with New Repurpose button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            Content Repurposing Studio
          </h2>
          <p className="text-xs text-zinc-400">
            Turn one core post, video, or draft into native Instagram, YouTube, and LinkedIn formats.
          </p>
        </div>

        <Button type="button" onClick={handleNewRepurpose}>
          <Plus className="h-4 w-4" />
          New Repurpose
        </Button>
      </div>

      {formOpen && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Form */}
          <Card className="p-6 lg:col-span-5 h-fit">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Repurpose Settings
              </h3>
              <Badge>Gemini AI</Badge>
            </div>

            <form onSubmit={handleGenerate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Original Content *
                </label>
                <textarea
                  ref={contentInputRef}
                  rows={5}
                  required
                  value={originalContent}
                  onChange={(e) => setOriginalContent(e.target.value)}
                  placeholder="Paste your video transcript, blog excerpt, tweet thread, or rough notes..."
                  className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Source Platform
                  </label>
                  <select
                    value={sourcePlatform}
                    onChange={(e) => setSourcePlatform(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
                  >
                    {SOURCE_PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Content Tone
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
                  Target Platforms
                </label>
                <div className="flex flex-wrap gap-2">
                  {TARGET_PLATFORMS.map((platform) => {
                    const active = targetPlatforms.includes(platform);
                    return (
                      <button
                        key={platform}
                        type="button"
                        onClick={() => toggleTargetPlatform(platform)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-indigo-500/40 bg-indigo-500/20 text-indigo-200'
                            : 'border-white/[0.08] bg-white/[0.03] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {platform}
                      </button>
                    );
                  })}
                </div>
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
                    Repurposing Content...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Repurpose Content
                  </>
                )}
              </Button>
            </form>
          </Card>

          {/* Generated Output */}
          <div className="lg:col-span-7">
            {!result && !generating ? (
              <Card className="flex h-full min-h-[320px] flex-col items-center justify-center p-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                  <Repeat className="h-6 w-6" />
                </div>
                <h3 className="mt-4 font-display text-base font-semibold text-white">
                  Ready to multiply your content
                </h3>
                <p className="mt-1.5 max-w-sm text-xs text-zinc-400">
                  Paste your original content, select target platforms, and generate tailored
                  Instagram, YouTube Shorts, and LinkedIn versions.
                </p>
              </Card>
            ) : generating ? (
              <Card className="flex h-full min-h-[320px] flex-col items-center justify-center p-10 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
                <p className="mt-3 text-sm font-medium text-zinc-200">
                  Adapting for {targetPlatforms.join(', ')}...
                </p>
              </Card>
            ) : (
              <Card className="space-y-5 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>{sourcePlatform}</Badge>
                    <Badge>{tone}</Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={handleCopyAll}>
                      {copiedKey === 'all' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      {copiedKey === 'all' ? 'Copied All' : 'Copy All'}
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
                      {saved ? 'Saved' : 'Save Repurpose'}
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {outputEntries.map((entry) => (
                    <div
                      key={entry.key}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge>{entry.label}</Badge>
                          <span className="text-xs text-zinc-400">{entry.subtitle}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(entry.key, entry.text)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-zinc-400 hover:bg-white/[0.06] hover:text-white cursor-pointer"
                        >
                          {copiedKey === entry.key ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          {copiedKey === entry.key ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                        {entry.text}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Saved Repurposes Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">
              Saved Repurposed Content
            </h3>
            <p className="text-xs text-zinc-400">
              Multi-platform packages saved to your account.
            </p>
          </div>
          <Badge>{savedItems.length} saved</Badge>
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
            Loading saved repurposes...
          </Card>
        ) : savedItems.length === 0 ? (
          <Card className="p-8 text-center">
            <Repeat className="mx-auto h-7 w-7 text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-200">No repurposed content yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Click New Repurpose above to transform your first piece of content.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedItems.map((item) => (
              <Card key={item.id} hover className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge>{item.content?.sourcePlatform || item.platform}</Badge>
                      {item.tone && <Badge>{item.tone}</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(item.id)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      aria-label="Delete saved repurpose"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h4 className="mt-3 line-clamp-2 font-display text-sm font-semibold text-white">
                    {item.topic}
                  </h4>

                  {item.content?.targetPlatforms?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {item.content.targetPlatforms.map((tp) => (
                        <span
                          key={tp}
                          className="rounded-md bg-white/[0.05] px-2 py-0.5 text-[11px] text-zinc-400"
                        >
                          {tp}
                        </span>
                      ))}
                    </div>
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
                    Open Repurpose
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
