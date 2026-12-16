import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

/**
 * Clean stage-aware placeholder for modules wired in Stages 2–4.
 */
export function PlaceholderPage({ title, stage, description }) {
  const navigate = useNavigate();

  return (
    <Card className="mx-auto max-w-2xl p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-400">
        <Layers className="h-6 w-6" />
      </div>
      <div className="mt-4">
        <Badge>{stage}</Badge>
      </div>
      <h2 className="mt-3 font-display text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 text-sm text-zinc-400">{description}</p>
      <div className="mt-6 flex justify-center">
        <Button variant="secondary" onClick={() => navigate('/')}>
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Button>
      </div>
    </Card>
  );
}
