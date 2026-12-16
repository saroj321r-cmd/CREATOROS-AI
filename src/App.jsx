import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { AuthPage } from './pages/AuthPage';
import { Dashboard } from './pages/Dashboard';
import { IdeaVault } from './pages/IdeaVault';
import { ContentCalendar } from './pages/ContentCalendar';
import { HistoryPage } from './pages/HistoryPage';
import { ScriptGenerator } from './pages/ScriptGenerator';
import { CaptionGenerator } from './pages/CaptionGenerator';
import { RepurposeContent } from './pages/RepurposeContent';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090f] text-zinc-400">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-400" />
        Loading CreatorOS...
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/scripts" element={<ScriptGenerator />} />
        <Route path="/repurpose" element={<RepurposeContent />} />
        <Route path="/captions" element={<CaptionGenerator />} />
        <Route path="/calendar" element={<ContentCalendar />} />
        <Route path="/vault" element={<IdeaVault />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
