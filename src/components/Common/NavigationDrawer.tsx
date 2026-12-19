import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  DrawerNavId,
  resolveDrawerIdFromTab,
  useNavigation,
} from '../../context/NavigationContext';
import {
  X,
  Home,
  CalendarCheck,
  Award,
  Wallet,
  BookOpen,
  BookText,
  CalendarDays,
  Clock,
  Bell,
  Newspaper,
  Info,
  Phone,
  LogOut,
  User as UserIcon,
  ChevronRight,
} from 'lucide-react';

interface DrawerLinkConfig {
  id: DrawerNavId;
  labelEn: string;
  labelMl: string;
  icon: React.ComponentType<{ className?: string }>;
}

const DRAWER_LINKS: DrawerLinkConfig[] = [
  { id: 'home', labelEn: 'Home', labelMl: 'ഹോം', icon: Home },
  { id: 'attendance', labelEn: 'Attendance', labelMl: 'ഹാജർ', icon: CalendarCheck },
  { id: 'result', labelEn: 'Result', labelMl: 'റിസൾട്ട്', icon: Award },
  { id: 'fees', labelEn: 'Fees', labelMl: 'ഫീസ്', icon: Wallet },
  { id: 'study_material', labelEn: 'Study Material', labelMl: 'പഠനസാമഗ്രികൾ', icon: BookOpen },
  { id: 'digital_diary', labelEn: 'Digital Diary', labelMl: 'ഡിജിറ്റൽ ഡയറി', icon: BookText },
  { id: 'academic_calendar', labelEn: 'Academic Calendar', labelMl: 'അക്കാദമിക് കലണ്ടർ', icon: CalendarDays },
  { id: 'timetable', labelEn: 'Timetable', labelMl: 'ടൈംടേബിൾ', icon: Clock },
  { id: 'notifications', labelEn: 'Notifications', labelMl: 'അറിയിപ്പുകൾ', icon: Bell },
  { id: 'news', labelEn: 'News', labelMl: 'വാർത്തകൾ', icon: Newspaper },
  { id: 'about', labelEn: 'About', labelMl: 'മദ്രസയെ കുറിച്ച്', icon: Info },
  { id: 'contact', labelEn: 'Contact', labelMl: 'ബന്ധപ്പെടുക', icon: Phone },
];

export const NavigationDrawer: React.FC = () => {
  const { user, lang, t, logout, institutionSettings } = useAuth();
  const { isDrawerOpen, closeDrawer, activeTabKey, navigateToDrawerItem } = useNavigation();

  if (!user) return null;

  const isMl = lang === 'ml';
  const activeDrawerId = resolveDrawerIdFromTab(activeTabKey, user.role);

  const madrasaName = isMl
    ? institutionSettings?.madrasaNameMl ||
      institutionSettings?.institutionNameMl ||
      institutionSettings?.madrasaNameEn ||
      institutionSettings?.institutionName ||
      'അൽ മദ്റസത്തുൽ ഇസ്ലാമിയ്യ'
    : institutionSettings?.madrasaNameEn ||
      institutionSettings?.institutionName ||
      'Al Madrasathul Islamiya Pallikkuth';

  const subtitle =
    institutionSettings?.institutionSubtitle ||
    (isMl ? institutionSettings?.locationMl : institutionSettings?.locationEn) ||
    'Islamic Education & Digital Learning';

  const roleLabel =
    user.role === 'admin'
      ? isMl
        ? t.adminRole || 'പ്രിൻസിപ്പൽ'
        : 'Principal'
      : user.role === 'teacher'
      ? isMl
        ? t.teacherRole || 'അധ്യാപകൻ'
        : 'Teacher'
      : isMl
      ? t.parentRole || 'രക്ഷിതാവ്'
      : 'Parent';

  const roleBadgeClass =
    user.role === 'admin'
      ? 'bg-purple-100 text-purple-800 border-purple-200'
      : user.role === 'teacher'
      ? 'bg-blue-100 text-blue-800 border-blue-200'
      : 'bg-emerald-100 text-[#047857] border-[#7CC21F]/40';

  const userDisplayName =
    isMl && user.nameMl ? user.nameMl : user.nameEn || user.name || 'User';

  const handleLogout = () => {
    closeDrawer();
    logout();
  };

  return (
    <div
      className={`fixed inset-0 z-50 print:hidden ${
        isDrawerOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
      aria-hidden={!isDrawerOpen}
    >
      {/* Dimmed Backdrop */}
      <div
        onClick={closeDrawer}
        className={`fixed inset-0 bg-slate-900/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          isDrawerOpen ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Slide-out Left Sidebar Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isMl ? 'നാവിഗേഷൻ മെനു' : 'Navigation Menu'}
        className={`fixed inset-y-0 left-0 w-72 sm:w-80 max-w-[85vw] bg-white shadow-2xl border-r-2 border-[#7CC21F]/50 flex flex-col transform transition-transform duration-300 ease-out ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* 1. Drawer Header: Madrasa Name/Logo & Close (X) Button */}
        <div className="bg-gradient-to-br from-[#065f46] via-[#047857] to-[#059669] text-white px-4 py-4 border-b-2 border-[#7CC21F] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white ring-2 ring-[#7CC21F]/80 flex items-center justify-center shadow-sm shrink-0 overflow-hidden p-0.5">
              <img
                src="/logo.png"
                alt="Al Madrasathul Islamiya Pallikkuth"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h2
                className={`text-sm font-bold leading-snug text-white line-clamp-2 ${
                  isMl ? 'font-ml' : 'font-title tracking-wide'
                }`}
              >
                {madrasaName}
              </h2>
              <p className="text-[11px] text-[#d9f4a6] truncate mt-0.5">
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label={isMl ? 'മെനു അടയ്ക്കുക' : 'Close navigation menu'}
            className="p-2 rounded-xl text-white/90 hover:text-white hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-[#7CC21F] transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. User Info Section */}
        <div className="px-4 py-3.5 bg-[#F7FBF6] border-b border-[#7CC21F]/35 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#047857] text-white ring-2 ring-[#7CC21F]/60 flex items-center justify-center shrink-0 shadow-xs">
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {isMl ? 'ലോഗിൻ ചെയ്തത്' : 'Logged in as'}
              </p>
              <p className="text-sm font-bold text-slate-900 truncate leading-tight mt-0.5">
                {userDisplayName}
              </p>
              <span
                className={`inline-block mt-1 px-2 py-0.5 text-[10px] font-bold rounded-full border ${roleBadgeClass}`}
              >
                {roleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Navigation Links List */}
        <nav
          className="flex-1 overflow-y-auto px-3 py-3 space-y-1"
          aria-label={isMl ? 'പോർട്ടൽ ലിങ്കുകൾ' : 'Portal Navigation Links'}
        >
          {DRAWER_LINKS.map(item => {
            const Icon = item.icon;
            const isActive = activeDrawerId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToDrawerItem(item.id, user.role)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150 cursor-pointer text-left group relative overflow-hidden ${
                  isActive
                    ? 'bg-[#047857] text-white shadow-sm ring-1 ring-[#7CC21F]/60'
                    : 'text-slate-700 hover:bg-[#F7FBF6] hover:text-[#047857]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#7CC21F]"
                  />
                )}
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#d9f4a6]'
                        : 'text-[#047857]/80 group-hover:text-[#047857]'
                    }`}
                  />
                  <span className={`truncate ${isMl ? 'font-ml' : ''}`}>
                    {isMl ? item.labelMl : item.labelEn}
                  </span>
                </span>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isActive
                      ? 'text-[#7CC21F] translate-x-0.5'
                      : 'text-slate-300 group-hover:text-[#7CC21F] group-hover:translate-x-0.5'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* 4. Footer Actions: Clear Logout Button */}
        <div className="p-3.5 border-t border-slate-200 bg-slate-50/80 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 active:bg-rose-100 text-rose-700 border border-rose-200 hover:border-rose-300 font-bold text-sm shadow-2xs transition cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{isMl ? t.navLogout || 'ലോഗ് ഔട്ട്' : 'Logout'}</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
