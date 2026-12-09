import React, { Suspense, useEffect, useState } from 'react';
import type { AppMode } from './types/dsaApi';
import { UserApp } from './pages/user/UserApp';

const AdminApp = React.lazy(() =>
  import('./pages/admin/AdminApp').then((m) => ({ default: m.AdminApp }))
);

function detectModeFromUrl(): AppMode | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('mode');
    if (q === 'admin') return 'admin';
    if (q === 'user') return 'user';
  } catch {
    // ignore
  }
  return null;
}

export function App(): JSX.Element {
  const [mode, setMode] = useState<AppMode | null>(() => detectModeFromUrl());

  useEffect(() => {
    if (mode) return;
    let active = true;
    if (window.dsaApi?.getAppInfo) {
      window.dsaApi
        .getAppInfo()
        .then((info) => {
          if (active) setMode(info.mode === 'admin' ? 'admin' : 'user');
        })
        .catch(() => {
          if (active) setMode('user');
        });
    } else {
      setMode('user');
    }
    return () => {
      active = false;
    };
  }, [mode]);

  if (!mode) {
    return (
      <div className="h-screen w-screen bg-app text-primary flex flex-col items-center justify-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        </div>
        <div className="text-sm text-secondary tracking-wide">正在初始化 DSA 上机备考助手…</div>
      </div>
    );
  }

  if (mode === 'admin') {
    return (
      <Suspense
        fallback={
          <div className="h-screen w-screen bg-app text-primary flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
            <div className="text-sm text-secondary">正在加载教师管理端…</div>
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    );
  }

  return <UserApp />;
}
