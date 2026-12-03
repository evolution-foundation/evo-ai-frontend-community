import React, { Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
// Force HMR stylesheet reload buster: 2
import AppRouter from './routes';

const DesignLabPage = React.lazy(() => import('./pages/DesignLab/DesignLabPage'));
const DesignLabV2Page = React.lazy(() => import('./pages/DesignLab/DesignLabV2Page'));
const DesignLabV3Page = React.lazy(() => import('./pages/DesignLab/DesignLabV3Page'));
import { AuthProvider } from './contexts/AuthContext';
import { DarkModeProvider } from './contexts/ThemeContext';
import ImpersonationBar from './components/ImpersonationBar';
import AppInitializer from './components/AppInitializer';
import { GlobalConfigProvider } from './contexts/GlobalConfigContext';
import { NotificationsProvider } from './contexts/NotificationsContext';
import { PermissionsProvider } from './contexts/PermissionsContext';
import { UISettingsApplier } from './components/UISettingsApplier';
import { unlockAudioContext } from '@/utils/audioNotificationUtils';
import { PluginHostProvider, PluginSlot } from '@/plugin-host';

import { Toaster } from '@evoapi/design-system';

import { useIsDarkClass } from '@/hooks/chat/useIsDarkClass';

// Componente wrapper para o Toaster que usa o contexto de tema
function ThemedToaster() {
  const isDark = useIsDarkClass();

  return (
    <Toaster
      position="top-right"
      richColors
      closeButton
      duration={2000}
      theme={isDark ? 'dark' : 'light'}
    />
  );
}

function App() {
  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '';
  const isDesignLabRoute =
    currentPath === '/design-lab' ||
    currentPath === '/design-lab/' ||
    currentPath === '/design-lab-v2' ||
    currentPath === '/design-lab-v2/' ||
    currentPath === '/design-lab-v3' ||
    currentPath === '/design-lab-v3/';

  useEffect(() => {
    if (isDesignLabRoute) return;
    // Try to unlock the AudioContext on the widest possible range of user
    // interactions so notification sounds work even if the user never clicked
    // or typed before switching tabs (the original EVO-977 scenario).
    const gestureEvents: Array<keyof WindowEventMap> = [
      'click',
      'keydown',
      'pointerdown',
      'touchstart',
    ];
    const unlock = () => unlockAudioContext();
    // `once: true` removes the listener automatically after first fire,
    // so no manual cleanup is needed for these.
    gestureEvents.forEach(evt => window.addEventListener(evt, unlock, { once: true }));

    // visibilitychange does not count as a user gesture, but when the tab
    // becomes visible again the browser usually allows resume() — try it.
    const onVisibility = () => {
      if (!document.hidden) unlockAudioContext();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isDesignLabRoute]);

  if (isDesignLabRoute) {
    return (
      <BrowserRouter>
        <Suspense
          fallback={
            <div className="flex h-dvh items-center justify-center text-sm text-muted-foreground">
              Carregando Design Lab…
            </div>
          }
        >
          <Routes>
            <Route path="/design-lab" element={<DesignLabPage />} />
            <Route path="/design-lab-v2" element={<DesignLabV2Page />} />
            <Route path="/design-lab-v3" element={<DesignLabV3Page />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    );
  }

  return (
    <PluginHostProvider>
      <AuthProvider>
        <DarkModeProvider>
          <GlobalConfigProvider>
            <UISettingsApplier />
            {/* RouterGuard renders the same panel and knows which paths are
                public, so the provider must not block here (CRM-164). */}
            <PermissionsProvider blockOnLoadFailure={false}>
            <NotificationsProvider>
              <AppInitializer>
                <PluginSlot id="notifications.banner" />
                <ImpersonationBar />
                <AppRouter />
                <ThemedToaster />
              </AppInitializer>
            </NotificationsProvider>
            </PermissionsProvider>
          </GlobalConfigProvider>
        </DarkModeProvider>
      </AuthProvider>
    </PluginHostProvider>
  );
}

export default App;
