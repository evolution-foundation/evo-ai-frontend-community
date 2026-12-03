import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@evoapi/design-system';
import { toast } from 'sonner';
import { Header, MobileBottomNav, Sidebar } from './components';
import {
  getCustomerMenuItems,
  MenuItem as MenuItemType,
  filterMenuItemsByPermissions,
} from './config/menuItems';

import { useLanguage } from '../../hooks/useLanguage';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '@/contexts/PermissionsContext';
import { useMenuState } from '@/hooks/useMenuState';
import { useDashboardApps } from '@/hooks/useDashboardApps';
import { useVisualViewportBounds } from '@/hooks/useVisualViewportBounds';
import { injectDashboardAppsIntoMenu } from '@/utils/injectDashboardApps';
import { WelcomeTourModal } from '@/components/WelcomeTourModal';
import ErrorBoundary from '@/components/ErrorBoundary';
import { errorBoundaryKey } from './errorBoundaryKey';

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { t } = useLanguage('layout');
  const { user, logout } = useAuth();
  const { can, canAny, canAll } = usePermissions();
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;

  // Estados do layout
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  // Load dashboard apps for sidebar integration
  const { apps: dashboardApps } = useDashboardApps({
    autoLoad: true,
    loadDelay: 1000, // Defer slightly to not block initial render
  });

  // Load saved sidebar state
  useEffect(() => {
    const savedState = localStorage.getItem('sidebar-collapsed');
    if (savedState) {
      setIsCollapsed(JSON.parse(savedState));
    }
  }, []);

  // Save sidebar state
  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', JSON.stringify(isCollapsed));
  }, [isCollapsed]);

  // Menu items baseado no tipo de usuário e rota atual
  const getMenuItems = useCallback((): MenuItemType[] => {
    return getCustomerMenuItems(t);
  }, [t]);

  const menuItems = useMemo(() => {
    const rawMenuItems = getMenuItems();
    let finalItems = filterMenuItemsByPermissions(rawMenuItems, can, canAny, canAll, user?.role?.key);

    if (dashboardApps.length > 0) {
      finalItems = injectDashboardAppsIntoMenu(finalItems, dashboardApps);
    }

    return finalItems;
  }, [getMenuItems, can, canAny, canAll, dashboardApps, user?.role?.key]);

  // Use the custom menu state hook
  const menuState = useMenuState(menuItems, setIsMobileMenuOpen);

  // Tracks the real visible viewport (height + offsetTop) so the app shell shrinks
  // and stays pinned above an open mobile keyboard instead of the composer at the
  // bottom getting covered by it. Falls back to the `h-dvh` class (via the null
  // check below) where the API isn't available — see useVisualViewportBounds for
  // why height alone isn't enough on iOS Safari.
  const viewportBounds = useVisualViewportBounds();

  const handleLogout = async () => {
    setLogoutDialogOpen(false);

    toast.loading(t('logout.loggingOut'), { id: 'logout' });

    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      await logout(); // Now await the async logout function
      toast.success(t('logout.success'), { id: 'logout' });
      await new Promise(resolve => setTimeout(resolve, 500));
      navigate('/login');
    } catch {
      toast.error(t('logout.error'), { id: 'logout' });
    }
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Se não há usuário, não renderizar o layout
  if (!user) {
    return <div className="flex h-screen items-center justify-center">{t('common.loading')}</div>;
  }

  const isMobileKeyboardOpen =
    viewportBounds != null &&
    typeof window !== 'undefined' &&
    viewportBounds.height < window.innerHeight - 150;

  return (
    <div
      className="flex flex-col h-dvh evo-morph"
      style={{
        background: 'var(--ambient-backdrop, var(--background))',
        ...(viewportBounds != null
          ? {
              position: 'fixed',
              top: viewportBounds.offsetTop,
              left: 0,
              width: '100%',
              height: `${viewportBounds.height}px`,
            }
          : {}),
      }}
    >

      {/* Header */}
      <Header
        user={user}
        isCollapsed={isCollapsed}
        isMobileMenuOpen={isMobileMenuOpen}
        menuItems={menuItems}
        activeMenu={menuState.activeMenu}
        pathname={pathname}
        toggleSidebar={toggleSidebar}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
        setLogoutDialogOpen={setLogoutDialogOpen}
        isMenuItemActive={menuState.isMenuItemActive}
        isMenuWithSubItemsActive={menuState.isMenuWithSubItemsActive}
        handleMenuClick={menuState.handleMenuClick}
      />

      {/* Main Layout Container — Vidro Arquitetônico Aérea with structural 12px gutters */}
      <div className="flex flex-1 min-h-0 relative md:p-3 md:gap-3 evo-morph">
        {/* Sidebar */}
        <Sidebar
          isCollapsed={isCollapsed}
          menuItems={menuItems}
          activeSubmenu={menuState.activeSubmenu}
          activeMenu={menuState.activeMenu}
          isMenuWithSubItemsActive={menuState.isMenuWithSubItemsActive}
          handleMenuClick={menuState.handleMenuClick}
          setActiveSubmenu={menuState.setActiveSubmenu}
        />

        {/* Main Content */}
        <main className="flex-1 min-h-0 overflow-auto evo-shell-panel md:rounded-2xl md:border evo-morph">
          {/* Keyed by path so a crashed page does not keep the fallback up after navigating away
              (except inside Conversations — see errorBoundaryKey) */}
          <div className="h-full">
            <ErrorBoundary key={errorBoundaryKey(pathname)} resetKey={pathname}>
              {children}
            </ErrorBoundary>
          </div>
        </main>

      </div>

      {/* Mobile Bottom Navigation Bar (Vidro Arquitetônico Aérea) */}
      <MobileBottomNav
        menuItems={menuItems}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
        hidden={isMobileKeyboardOpen}
      />

      {/* Tour */}
      <WelcomeTourModal />

      {/* Logout Dialog */}
      <Dialog open={logoutDialogOpen} onOpenChange={setLogoutDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader className="text-left space-y-2">
            <DialogTitle className="text-lg font-semibold">{t('logout.title')}</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              {t('logout.description')}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setLogoutDialogOpen(false)}>
              {t('logout.cancel')}
            </Button>
            <Button onClick={handleLogout}>{t('logout.confirm')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
