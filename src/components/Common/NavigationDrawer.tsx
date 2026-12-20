import React, { useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';
import { getUserInitials } from '../../utils/profileUtils';
import { getPortalIcon, PortalIconComponent } from '../../utils/portalIcons';
import { X, LogOut, ChevronRight } from 'lucide-react';

interface DrawerLinkConfig {
  tabKey: string;
  labelEn: string;
  labelMl: string;
  icon: PortalIconComponent;
  visible?: boolean;
}

export const NavigationDrawer: React.FC = () => {
  const { user, lang, t, logout, institutionSettings } = useAuth();
  const { isDrawerOpen, closeDrawer, activeTabKey, navigateToTab } = useNavigation();

  const isMl = lang === 'ml';

  const drawerLinks = useMemo<DrawerLinkConfig[]>(() => {
    if (!user) return [];

    if (user.role === 'admin') {
      const perms = user.permissions;
      return [
        { tabKey: 'overview', labelEn: 'Home', labelMl: 'ഹോം', icon: getPortalIcon('admin', 'overview') },
        {
          tabKey: 'monitoring',
          labelEn: t.navMarkMonitoring || 'Mark Monitoring',
          labelMl: t.navMarkMonitoring || 'മാർക്ക് മോണിറ്ററിംഗ്',
          icon: getPortalIcon('admin', 'monitoring'),
          visible: !perms || perms.marksReports?.view !== false,
        },
        {
          tabKey: 'reports',
          labelEn: 'Result',
          labelMl: t.navProgressReport || 'റിസൾട്ട്',
          icon: getPortalIcon('admin', 'reports'),
          visible: !perms || perms.marksReports?.view !== false,
        },
        {
          tabKey: 'hikma_exam',
          labelEn: 'Hikma Exam',
          labelMl: 'ഹിക്മ പരീക്ഷ',
          icon: getPortalIcon('admin', 'hikma_exam'),
          visible: !perms || perms.marksReports?.view !== false,
        },
        {
          tabKey: 'exams',
          labelEn: t.navExams || 'Exams',
          labelMl: t.navExams || 'പരീക്ഷകൾ',
          icon: getPortalIcon('admin', 'exams'),
          visible: !perms || perms.academicExams?.view !== false,
        },
        {
          tabKey: 'classes_subjects',
          labelEn: t.navClassesSubjects || 'Classes & Subjects',
          labelMl: t.navClassesSubjects || 'ക്ലാസുകളും വിഷയങ്ങളും',
          icon: getPortalIcon('admin', 'classes_subjects'),
          visible: !perms || perms.academicExams?.view !== false,
        },
        {
          tabKey: 'students',
          labelEn: t.navStudents || 'Students',
          labelMl: t.navStudents || 'വിദ്യാർത്ഥികൾ',
          icon: getPortalIcon('admin', 'students'),
          visible: !perms || perms.students?.view !== false,
        },
        {
          tabKey: 'teachers',
          labelEn: t.navTeachers || 'Teachers',
          labelMl: t.navTeachers || 'അധ്യാപകർ',
          icon: getPortalIcon('admin', 'teachers'),
          visible: !perms || perms.teachers?.view !== false,
        },
        {
          tabKey: 'parents',
          labelEn: t.navParents || 'Parents',
          labelMl: t.navParents || 'രക്ഷിതാക്കൾ',
          icon: getPortalIcon('admin', 'parents'),
          visible: !perms || perms.students?.view !== false,
        },
        {
          tabKey: 'fees',
          labelEn: t.navFees || 'Fees',
          labelMl: t.navFees || 'ഫീസ്',
          icon: getPortalIcon('admin', 'fees'),
          visible: !perms || perms.feesCollections?.view !== false,
        },
        {
          tabKey: 'attendance',
          labelEn: t.navAttendance || 'Attendance & Holidays',
          labelMl: t.navAttendance || 'ഹാജർ & അവധികൾ',
          icon: getPortalIcon('admin', 'attendance'),
        },
        {
          tabKey: 'study_materials',
          labelEn: t.navStudyMaterials || 'Study Material',
          labelMl: t.navStudyMaterials || 'പഠനസാമഗ്രികൾ',
          icon: getPortalIcon('admin', 'study_materials'),
        },
        {
          tabKey: 'time_table',
          labelEn: 'Timetable',
          labelMl: 'ടൈംടേബിൾ',
          icon: getPortalIcon('admin', 'time_table'),
        },
        {
          tabKey: 'digital_diary',
          labelEn: 'Digital Diary',
          labelMl: 'ഡിജിറ്റൽ ഡയറി',
          icon: getPortalIcon('admin', 'digital_diary'),
        },
        {
          tabKey: 'academic_calendar',
          labelEn: 'Academic Calendar',
          labelMl: 'അക്കാദമിക് കലണ്ടർ',
          icon: getPortalIcon('admin', 'academic_calendar'),
        },
        {
          tabKey: 'quiz',
          labelEn: 'Quiz',
          labelMl: 'ക്വിസ്',
          icon: getPortalIcon('admin', 'quiz'),
        },
        {
          tabKey: 'lms',
          labelEn: 'LMS',
          labelMl: 'എൽ.എം.എസ്',
          icon: getPortalIcon('admin', 'lms'),
        },
        {
          tabKey: 'audit_logs',
          labelEn: t.navAuditLogs || 'Audit Logs',
          labelMl: t.navAuditLogs || 'ഓഡിറ്റ് ലോഗുകൾ',
          icon: getPortalIcon('admin', 'audit_logs'),
        },
        {
          tabKey: 'settings',
          labelEn: t.navSettings || 'Settings',
          labelMl: t.navSettings || 'ക്രമീകരണങ്ങൾ',
          icon: getPortalIcon('admin', 'settings'),
          visible: !perms || perms.settings?.view !== false,
        },
      ].filter(item => item.visible !== false);
    }

    if (user.role === 'teacher') {
      return [
        { tabKey: 'home', labelEn: 'Home', labelMl: 'ഹോം', icon: getPortalIcon('teacher', 'home') },
        { tabKey: 'my_class', labelEn: 'My Class', labelMl: 'എന്റെ ക്ലാസ്', icon: getPortalIcon('teacher', 'my_class') },
        { tabKey: 'attendance', labelEn: 'Attendance', labelMl: 'ഹാജർ', icon: getPortalIcon('teacher', 'attendance') },
        { tabKey: 'mark_entry', labelEn: 'Mark Entry', labelMl: 'മാർക്ക് എൻട്രി', icon: getPortalIcon('teacher', 'mark_entry') },
        { tabKey: 'result', labelEn: 'Result', labelMl: 'റിസൾട്ട്', icon: getPortalIcon('teacher', 'result') },
        { tabKey: 'hikma_exam', labelEn: 'Hikma Exam', labelMl: 'ഹിക്മ പരീക്ഷ', icon: getPortalIcon('teacher', 'hikma_exam') },
        { tabKey: 'fees', labelEn: 'Fees', labelMl: 'ഫീസ്', icon: getPortalIcon('teacher', 'fees') },
        { tabKey: 'study_materials', labelEn: 'Study Material', labelMl: 'പഠനസാമഗ്രികൾ', icon: getPortalIcon('teacher', 'study_materials') },
        { tabKey: 'lms', labelEn: 'LMS', labelMl: 'എൽ.എം.എസ്', icon: getPortalIcon('teacher', 'lms') },
        { tabKey: 'quiz', labelEn: 'Quiz', labelMl: 'ക്വിസ്', icon: getPortalIcon('teacher', 'quiz') },
        { tabKey: 'digital_diary', labelEn: 'Digital Diary', labelMl: 'ഡിജിറ്റൽ ഡയറി', icon: getPortalIcon('teacher', 'digital_diary') },
        { tabKey: 'academic_calendar', labelEn: 'Academic Calendar', labelMl: 'അക്കാദമിക് കലണ്ടർ', icon: getPortalIcon('teacher', 'academic_calendar') },
        { tabKey: 'time_table', labelEn: 'Timetable', labelMl: 'ടൈംടേബിൾ', icon: getPortalIcon('teacher', 'time_table') },
        { tabKey: 'notification', labelEn: 'Notifications', labelMl: 'അറിയിപ്പുകൾ', icon: getPortalIcon('teacher', 'notification') },
        { tabKey: 'news', labelEn: 'News', labelMl: 'വാർത്തകൾ', icon: getPortalIcon('teacher', 'news') },
        { tabKey: 'contact', labelEn: 'Contact', labelMl: 'ബന്ധപ്പെടുക', icon: getPortalIcon('teacher', 'contact') },
        { tabKey: 'about', labelEn: 'About', labelMl: 'മദ്രസയെ കുറിച്ച്', icon: getPortalIcon('teacher', 'about') },
      ];
    }

    // Parent / Student Portal
    return [
      { tabKey: 'home', labelEn: 'Home', labelMl: 'ഹോം', icon: getPortalIcon('parent', 'home') },
      { tabKey: 'attendance', labelEn: 'Attendance', labelMl: 'ഹാജർ', icon: getPortalIcon('parent', 'attendance') },
      { tabKey: 'time_table', labelEn: 'Timetable', labelMl: 'ടൈംടേബിൾ', icon: getPortalIcon('parent', 'time_table') },
      { tabKey: 'report', labelEn: 'Result', labelMl: 'റിസൾട്ട്', icon: getPortalIcon('parent', 'report') },
      { tabKey: 'hikma_exam', labelEn: 'Hikma Exam', labelMl: 'ഹിക്മ പരീക്ഷ', icon: getPortalIcon('parent', 'hikma_exam') },
      { tabKey: 'fees', labelEn: 'Fees', labelMl: 'ഫീസ്', icon: getPortalIcon('parent', 'fees') },
      { tabKey: 'study_materials', labelEn: 'Study Material', labelMl: 'പഠനസാമഗ്രികൾ', icon: getPortalIcon('parent', 'study_materials') },
      { tabKey: 'lms', labelEn: 'LMS', labelMl: 'എൽ.എം.എസ്', icon: getPortalIcon('parent', 'lms') },
      { tabKey: 'quiz', labelEn: 'Quiz', labelMl: 'ക്വിസ്', icon: getPortalIcon('parent', 'quiz') },
      { tabKey: 'digital_diary', labelEn: 'Digital Diary', labelMl: 'ഡിജിറ്റൽ ഡയറി', icon: getPortalIcon('parent', 'digital_diary') },
      { tabKey: 'academic_calendar', labelEn: 'Academic Calendar', labelMl: 'അക്കാദമിക് കലണ്ടർ', icon: getPortalIcon('parent', 'academic_calendar') },
      { tabKey: 'notification', labelEn: 'Notifications', labelMl: 'അറിയിപ്പുകൾ', icon: getPortalIcon('parent', 'notification') },
      { tabKey: 'news', labelEn: 'News', labelMl: 'വാർത്തകൾ', icon: getPortalIcon('parent', 'news') },
      { tabKey: 'contact', labelEn: 'Contact', labelMl: 'ബന്ധപ്പെടുക', icon: getPortalIcon('parent', 'contact') },
      { tabKey: 'about', labelEn: 'About', labelMl: 'മദ്രസയെ കുറിച്ച്', icon: getPortalIcon('parent', 'about') },
    ];
  }, [user, t]);

  if (!user) return null;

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
  const userInitials = getUserInitials(user.nameEn || user.name || user.username);

  const handleLogout = () => {
    closeDrawer();
    logout();
  };

  return (
    <div
      className={`fixed inset-0 z-[70] h-[100dvh] print:hidden ${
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

      {/* Slide-out Left Sidebar Panel (z-[70] ensures it stays above PWABottomNav z-50 across all portals) */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isMl ? 'നാവിഗേഷൻ മെനു' : 'Navigation Menu'}
        className={`fixed inset-y-0 left-0 h-[100dvh] max-h-[100dvh] w-72 sm:w-80 max-w-[85vw] bg-white shadow-2xl border-r-2 border-[#7CC21F]/50 flex flex-col overflow-hidden transform transition-transform duration-300 ease-out ${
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

        {/* 2. Clickable User Info Section -> Opens Edit Profile */}
        <button
          type="button"
          onClick={() => navigateToTab('edit_profile')}
          className={`w-full px-4 py-3.5 text-left border-b border-[#7CC21F]/35 shrink-0 transition cursor-pointer group focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#7CC21F] ${
            activeTabKey === 'edit_profile'
              ? 'bg-emerald-50/90'
              : 'bg-[#F7FBF6] hover:bg-emerald-50/80'
          }`}
          aria-label={isMl ? 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക' : 'Edit Profile'}
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#047857] text-white ring-2 ring-[#7CC21F] flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
              {user.photoUrl ? (
                <img
                  src={user.photoUrl}
                  alt={userDisplayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-sm font-extrabold tracking-wide select-none">
                  {userInitials}
                </span>
              )}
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
            <ChevronRight className="w-5 h-5 text-[#047857]/60 group-hover:text-[#047857] group-hover:translate-x-0.5 transition shrink-0" />
          </div>
        </button>

        {/* 3. Scrollable Navigation Links List */}
        <nav
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 py-3 space-y-1"
          aria-label={isMl ? 'പോർട്ടൽ ലിങ്കുകൾ' : 'Portal Navigation Links'}
        >
          {drawerLinks.map(item => {
            const Icon = item.icon;
            const isActive = activeTabKey === item.tabKey;

            return (
              <button
                key={item.tabKey}
                type="button"
                onClick={() => navigateToTab(item.tabKey)}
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
                    className={`w-5 h-5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-[#d9f4a6] stroke-[2.25]'
                        : 'text-[#047857] stroke-[1.75] group-hover:text-[#047857]'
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

        {/* 4. Pinned Footer Actions: Consistent Logout Button Across All 3 Portals */}
        <div className="mt-auto shrink-0 border-t border-slate-200 bg-slate-50/90 p-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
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
