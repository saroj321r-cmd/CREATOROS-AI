import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Sparkles,
  Plus,
  Loader2,
  AlertCircle,
  Copy,
  Check,
  BookmarkPlus,
  CheckCircle2,
  Trash2,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createGeneratedContent,
  deleteGeneratedContent,
  fetchSavedScripts,
} from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

const PLATFORMS = ['Instagram', 'YouTube', 'LinkedIn'];
const TONES = ['Engaging', 'Educational', 'Bold & Direct', 'Storytelling', 'Professional'];
const DURATIONS = ['30 sec', '60 sec', '90 sec', '3–5 min'];

/**
 * AI Script Generator — generates Hook, Talking Points, and CTA via /api/generate-script
 * and saves generated scripts to Supabase (`generated_contents`).
 */
export function ScriptGenerator() {
  const { user } = useAuth();
  const location = useLocation();
  const topicInputRef = useRef(null);

  const [formOpen, setFormOpen] = useState(true);
  const [topic, setTopic] = useState('');
  const [platform, setPlatform] = useState('Instagram');
  const [tone, setTone] = useState('Engaging');
  const [duration, setDuration] = useState('60 sec');
  const [audience, setAudience] = useState('Creators & Founders');

  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  const [script, setScript] = useState(null);

  const [savedScripts, setSavedScripts] = useState([]);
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

    fetchSavedScripts(user.id)
      .then((rows) => {
        if (mounted) setSavedScripts(rows);
      })
      .catch((err) => {
        if (mounted) setSavedError(err.message || 'Failed to load saved scripts.');
      })
      .finally(() => {
        if (mounted) setLoadingSaved(false);
      });

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const handleNewScript = () => {
    setFormOpen(true);
    setTopic('');
    setScript(null);
    setSaved(false);
    setError('');
    setTimeout(() => topicInputRef.current?.focus(), 0);
  };

  useEffect(() => {
    if (location.state?.reset) {
      handleNewScript();
    }
  }, [location.state?.reset]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic for your script.');
      return;
    }

    setGenerating(true);
    setError('');
    setSaved(false);

    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          platform,
          tone,
          duration,
          audience: audience.trim() || 'Creators',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to generate script.');
      }

      setScript(data);
    } catch (err) {
      setError(err.message || 'Unable to generate script. Check your Gemini API configuration.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveToSupabase = async () => {
    if (!script || !user) return;
    setSaving(true);
    setError('');
    try {
      const created = await createGeneratedContent({
        userId: user.id,
        type: 'script',
        topic: topic.trim(),
        platform,
        tone,
        audience: audience.trim() || 'Creators',
        content: {
          duration,
          hook: script.hook,
          talkingPoints: script.talkingPoints,
          cta: script.cta,
          caption: script.caption,
        },
      });
      setSavedScripts((prev) => [created, ...prev]);
      setSaved(true);
    } catch (err) {
      setError(err.message || 'Failed to save script to Supabase.');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadSavedScript = (item) => {
    setFormOpen(true);
    setTopic(item.topic || '');
    setPlatform(item.platform || 'Instagram');
    setTone(item.tone || 'Engaging');
    setAudience(item.audience || 'Creators & Founders');
    if (item.content?.duration) setDuration(item.content.duration);
    setScript({
      hook: item.content?.hook || '',
      talkingPoints: Array.isArray(item.content?.talkingPoints)
        ? item.content.talkingPoints
        : [],
      cta: item.content?.cta || '',
      caption: item.content?.caption || '',
    });
    setSaved(true);
    setError('');
  };

  const handleDeleteSavedScript = async (id) => {
    setSavedError('');
    try {
      await deleteGeneratedContent(id);
      setSavedScripts((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setSavedError(err.message || 'Failed to delete saved script.');
    }
  };

  const handleCopyAll = async () => {
    if (!script) return;
    const text = [
      `HOOK:\n${script.hook}`,
      `\nTALKING POINTS:\n${(script.talkingPoints || []).map((p, i) => `${i + 1}. ${p}`).join('\n')}`,
      `\nCTA:\n${script.cta}`,
      script.caption ? `\nCAPTION:\n${script.caption}` : '',
    ].join('\n');

    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Page Header with working New AI Script button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            AI Script Studio
          </h2>
          <p className="text-xs text-zinc-400">
            Generate structured creator scripts powered by Gemini and save them to your workspace.
          </p>
        </div>

        <Button type="button" onClick={handleNewScript}>
          <Plus className="h-4 w-4" />
          New AI Script
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Generator Form */}
        {formOpen && (
          <Card className="p-6 lg:col-span-5 h-fit">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-white">
                Script Parameters
              </h3>
              <Badge>Gemini AI</Badge>
            </div>

            <form onSubmit={handleGenerate} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Topic *
                </label>
                <textarea
                  ref={topicInputRef}
                  rows={3}
                  required
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., 3 AI workflows that save creators 10 hours a week"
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
                    Duration
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.1] bg-[#11111a] px-3 py-2 text-sm text-white focus:border-indigo-500/50 focus:outline-none"
                  >
                    {DURATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Audience
                  </label>
                  <input
                    type="text"
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="Creators & Founders"
                    className="w-full rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-indigo-500/50 focus:outline-none"
                  />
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
                    Generating Script...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Script
                  </>
                )}
              </Button>
            </form>
          </Card>
        )}

        {/* Generated Output */}
        <div className="lg:col-span-7">
          {!script && !generating ? (
            <Card className="flex h-full min-h-[320px] flex-col items-center justify-center p-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-white">
                Ready to write your next script
              </h3>
              <p className="mt-1.5 max-w-sm text-xs text-zinc-400">
                Enter your topic, platform, tone, and duration on the left, then click Generate
                Script to craft a Hook, Talking Points, and CTA.
              </p>
            </Card>
          ) : generating ? (
            <Card className="flex h-full min-h-[320px] flex-col items-center justify-center p-10 text-center">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
              <p className="mt-3 text-sm font-medium text-zinc-200">
                Crafting your {platform} script...
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Structuring hook, talking points, and call to action
              </p>
            </Card>
          ) : (
            <Card className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                <div className="flex items-center gap-2">
                  <Badge>{platform}</Badge>
                  <Badge>{duration}</Badge>
                  <Badge>{tone}</Badge>
                </div>

                <div className="flex items-center gap-2">
                  <Button type="button" variant="secondary" size="sm" onClick={handleCopyAll}>
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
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
                    {saved ? 'Saved to History' : 'Save Script'}
                  </Button>
                </div>
              </div>

              {/* Hook */}
              <div className="rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                  Hook (First 3 Seconds)
                </p>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
                  {script.hook}
                </p>
              </div>

              {/* Talking Points */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Talking Points
                </p>
                <ol className="mt-2.5 space-y-2.5">
                  {(script.talkingPoints || []).map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5 text-sm text-zinc-200"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-indigo-500/15 text-xs font-semibold text-indigo-300">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{point}</span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* CTA */}
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                  Call to Action (CTA)
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-100">{script.cta}</p>
              </div>

              {/* Caption */}
              {script.caption && (
                <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    Suggested Caption
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">{script.caption}</p>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Saved Scripts Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-white">Saved Scripts</h3>
            <p className="text-xs text-zinc-400">
              Scripts saved to your account persist across refreshes.
            </p>
          </div>
          <Badge>{savedScripts.length} saved</Badge>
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
            Loading saved scripts...
          </Card>
        ) : savedScripts.length === 0 ? (
          <Card className="p-8 text-center">
            <FileText className="mx-auto h-7 w-7 text-zinc-500" />
            <p className="mt-3 text-sm font-medium text-zinc-200">No saved scripts yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Generate a script above and click Save Script to store it here.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {savedScripts.map((item) => (
              <Card key={item.id} hover className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge>{item.platform}</Badge>
                      {item.content?.duration && <Badge>{item.content.duration}</Badge>}
                      {item.tone && <Badge>{item.tone}</Badge>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteSavedScript(item.id)}
                      className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                      aria-label="Delete saved script"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h4 className="mt-3 font-display text-sm font-semibold text-white">
                    {item.topic}
                  </h4>

                  {item.content?.hook && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      <span className="font-medium text-indigo-300">Hook:</span> {item.content.hook}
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
                    onClick={() => handleLoadSavedScript(item)}
                  >
                    Open Script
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
