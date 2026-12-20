import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';

interface NavigationContextValue {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  activeTabKey: string;
  syncActiveTab: (tabKey: string) => void;
  registerTabNavigator: (fn: (tabKey: string) => void) => () => void;
  navigateToTab: (tabKey: string) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState<string>('');
  const navigatorRef = useRef<((tabKey: string) => void) | null>(null);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(() => setIsDrawerOpen(prev => !prev), []);

  const syncActiveTab = useCallback((tabKey: string) => {
    setActiveTabKey(tabKey);
  }, []);

  const registerTabNavigator = useCallback((fn: (tabKey: string) => void) => {
    navigatorRef.current = fn;
    return () => {
      if (navigatorRef.current === fn) {
        navigatorRef.current = null;
      }
    };
  }, []);

  const navigateToTab = useCallback((tabKey: string) => {
    if (navigatorRef.current) {
      navigatorRef.current(tabKey);
      setActiveTabKey(tabKey);
    }
    setIsDrawerOpen(false);
    // Scroll main viewport container back to top smoothly
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Close drawer with Escape key
  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDrawerOpen]);

  // Prevent background scrolling inside #root while drawer is open
  useEffect(() => {
    const rootEl = document.getElementById('root');
    if (!rootEl) return;
    if (isDrawerOpen) {
      rootEl.style.overflow = 'hidden';
    } else {
      rootEl.style.overflow = '';
    }
    return () => {
      rootEl.style.overflow = '';
    };
  }, [isDrawerOpen]);

  return (
    <NavigationContext.Provider
      value={{
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        activeTabKey,
        syncActiveTab,
        registerTabNavigator,
        navigateToTab,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = () => {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation must be used within a NavigationProvider');
  }
  return ctx;
};
