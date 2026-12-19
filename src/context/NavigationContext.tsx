import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { UserRole } from '../types';

export type DrawerNavId =
  | 'home'
  | 'attendance'
  | 'result'
  | 'fees'
  | 'study_material'
  | 'digital_diary'
  | 'academic_calendar'
  | 'timetable'
  | 'notifications'
  | 'news'
  | 'about'
  | 'contact';

const ROLE_TAB_MAP: Record<UserRole, Record<DrawerNavId, string>> = {
  parent: {
    home: 'home',
    attendance: 'attendance',
    result: 'report',
    fees: 'fees',
    study_material: 'study_materials',
    digital_diary: 'digital_diary',
    academic_calendar: 'academic_calendar',
    timetable: 'time_table',
    notifications: 'notification',
    news: 'news',
    about: 'about',
    contact: 'contact',
  },
  teacher: {
    home: 'home',
    attendance: 'attendance',
    result: 'mark_entry',
    fees: 'fees',
    study_material: 'lms',
    digital_diary: 'digital_diary',
    academic_calendar: 'academic_calendar',
    timetable: 'time_table',
    notifications: 'notification',
    news: 'news',
    about: 'about',
    contact: 'contact',
  },
  admin: {
    home: 'overview',
    attendance: 'attendance',
    result: 'reports',
    fees: 'fees',
    study_material: 'study_materials',
    digital_diary: 'digital_diary',
    academic_calendar: 'academic_calendar',
    timetable: 'time_table',
    notifications: 'audit_logs',
    news: 'overview',
    about: 'settings',
    contact: 'settings',
  },
};

interface NavigationContextValue {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  activeTabKey: string;
  activeDrawerId: DrawerNavId | null;
  syncActiveTab: (tabKey: string) => void;
  registerTabNavigator: (fn: (tabKey: string) => void) => () => void;
  navigateToDrawerItem: (itemId: DrawerNavId, role?: UserRole) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export function resolveDrawerIdFromTab(tabKey: string, role?: UserRole): DrawerNavId | null {
  if (!role || !ROLE_TAB_MAP[role]) return null;
  const mapping = ROLE_TAB_MAP[role];
  const entries = Object.entries(mapping) as [DrawerNavId, string][];
  const match = entries.find(([, mappedTab]) => mappedTab === tabKey);
  return match ? match[0] : null;
}

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeTabKey, setActiveTabKey] = useState<string>('');
  const [activeRole, setActiveRole] = useState<UserRole | undefined>(undefined);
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

  const navigateToDrawerItem = useCallback((itemId: DrawerNavId, role?: UserRole) => {
    const resolvedRole = role || activeRole;
    if (!resolvedRole) return;
    setActiveRole(resolvedRole);
    const targetTab = ROLE_TAB_MAP[resolvedRole]?.[itemId];
    if (targetTab && navigatorRef.current) {
      navigatorRef.current(targetTab);
      setActiveTabKey(targetTab);
    }
    setIsDrawerOpen(false);
    // Scroll main viewport container back to top smoothly
    const rootEl = document.getElementById('root');
    if (rootEl) {
      rootEl.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeRole]);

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

  const activeDrawerId = resolveDrawerIdFromTab(activeTabKey, activeRole);

  return (
    <NavigationContext.Provider
      value={{
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        activeTabKey,
        activeDrawerId,
        syncActiveTab,
        registerTabNavigator,
        navigateToDrawerItem,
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
