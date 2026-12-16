import React, { useEffect, useState } from 'react';
import { History, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { deleteGeneratedContent, fetchGeneratedContents } from '../lib/db';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

/**
 * Generation History — displays and manages user-owned AI outputs stored in Supabase.
 */
export function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const data = await fetchGeneratedContents();
        setItems(data);
      } catch (err) {
        setError(err.message || 'Failed to load history.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteGeneratedContent(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete item.');
    }
  };

  if (loading) {
    return (
      <Card className="flex items-center justify-center p-12 text-zinc-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
        Loading generation history...
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Card className="flex items-center gap-2 border-red-500/30 bg-red-500/10 p-3 text-xs text-red-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </Card>
      )}

      {items.length === 0 ? (
        <Card className="p-10 text-center">
          <History className="mx-auto h-8 w-8 text-zinc-500" />
          <p className="mt-3 text-sm font-medium text-zinc-200">No generated content yet</p>
          <p className="mt-1 text-xs text-zinc-500">
            AI scripts, repurposed posts, and captions generated in Stage 3 will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id} className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Badge>{item.platform}</Badge>
                  <Badge>{item.type}</Badge>
                  <span className="text-xs text-zinc-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-medium text-white">{item.topic}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 cursor-pointer"
                aria-label="Delete history item"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
