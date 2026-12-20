import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';
import { useHorizontalScroll } from '../../hooks/useHorizontalScroll';
import { ExamManagement } from './ExamManagement';
import { ClassSubjectConfig } from './ClassSubjectConfig';
import { StudentManagement } from './StudentManagement';
import { TeacherManagement } from './TeacherManagement';
import { ParentManagement } from './ParentManagement';
import { MarkMonitoring } from './MarkMonitoring';
import { BulkReportsPrint } from './BulkReportsPrint';
import { AuditLogsView } from './AuditLogsView';
import { BackupSettings } from './BackupSettings';
import { FeeManagement } from './FeeManagement';
import { MarkVerificationModal } from './MarkVerificationModal';
import { StudyMaterialsManagement } from './StudyMaterialsManagement';
import { AdminAttendanceView } from './AdminAttendanceView';
import { db, safeOnSnapshot } from '../../services/firebase';
import { collection } from 'firebase/firestore';
import {
  Users,
  GraduationCap,
  Layers,
  BookOpen,
  Clock,
  CheckCircle2,
  Lock,
  Globe,
  AlertTriangle,
  RotateCcw,
  FileText,
  Shield,
  Settings,
  Eye,
  Calendar,
  Trash2,
  HelpCircle,
  Award,
  BookText,
  CalendarDays,
  CreditCard,
  CalendarCheck,
  ArrowRight,
} from 'lucide-react';
import { PlaceholderView } from '../Common/PlaceholderView';
import { PortalModuleEmptyView } from '../Common/PortalModuleEmptyView';
import { ProfileEditView } from '../Common/ProfileEditView';
import { HikmaAdminModule } from './HikmaAdminModule';
import { TimetableManager } from './TimetableManager';

export const AdminDashboard: React.FC = () => {
  const { user, fetchWithAuth, lang, t, institutionSettings } = useAuth();
  const { syncActiveTab, registerTabNavigator } = useNavigation();
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'exams'
    | 'classes_subjects'
    | 'students'
    | 'teachers'
    | 'parents'
    | 'fees'
    | 'attendance'
    | 'study_materials'
    | 'monitoring'
    | 'reports'
    | 'hikma_exam'
    | 'audit_logs'
    | 'settings'
    | 'time_table'
    | 'digital_diary'
    | 'academic_calendar'
    | 'quiz'
    | 'lms'
    | 'edit_profile'
  >('overview');

  // Keep heavy tabs mounted in background when navigated so switching is instant with 0 delay
  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(() => new Set(['overview']));

  useEffect(() => {
    setVisitedTabs(prev => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  useEffect(() => {
    syncActiveTab(activeTab);
  }, [activeTab, syncActiveTab]);

  useEffect(() => {
    return registerTabNavigator(tabKey => {
      setActiveTab(tabKey as typeof activeTab);
    });
  }, [registerTabNavigator]);

  const defaultOverview = {
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    totalSubjects: 0,
    isPublished: false,
    stats: {
      totalRequiredSheets: 0,
      countNotStarted: 0,
      countDraft: 0,
      countSubmitted: 0,
      countApproved: 0,
      countLocked: 0,
      countReturned: 0,
      pending: 0,
      submitted: 0,
      approved: 0,
      locked: 0,
    },
    recentLogs: [],
  };

  const [loading, setLoading] = useState(true);
  const [overviewData, setOverviewData] = useState<any>(defaultOverview);

  // Quick verify modal from overview
  const [verifyTarget, setVerifyTarget] = useState<{
    classId: string;
    subjectId: string;
    examinationId: string;
  } | null>(null);

  const isMl = lang === 'ml';
  const { scrollProps: navScrollProps } = useHorizontalScroll();

  const loadOverview = async () => {
    setLoading(true);
    try {
      const res = await fetchWithAuth('/api/monitoring/overview');
      if (res.ok) {
        const data = await res.json();
        setOverviewData({
          ...defaultOverview,
          ...data,
          stats: {
            ...defaultOverview.stats,
            ...(data?.stats || {}),
          },
        });
      }
    } catch (err) {
      console.error('Error loading admin overview:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();

    // Listen to in-memory custom events
    const handleStudentsUpdated = (e: any) => {
      const list = e.detail;
      if (Array.isArray(list)) {
        const validList = list.filter(
          (s: any) => s && s.status !== 'inactive' && Boolean(String(s.nameEn || s.name || '').trim()) && Boolean(String(s.admissionNo || '').trim())
        );
        const uniqueCount = new Map(validList.map(s => [s.admissionNo?.toString() || s.id, s])).size;
        setOverviewData((prev: any) => ({
          ...prev,
          totalStudents: uniqueCount,
        }));
      }
    };
    window.addEventListener('madrasa_students_updated', handleStudentsUpdated);

    // Also listen directly to Firestore students collection to ensure real-time consistency with Students tab
    const unsubStudents = safeOnSnapshot(
      collection(db, 'students'),
      snapshot => {
        if (!snapshot.empty) {
          const validDocs = snapshot.docs.filter(d => {
            const data = d.data();
            const hasName = Boolean(String(data.nameEn || data.name || '').trim());
            const hasAdmNo = Boolean(String(data.admissionNo || '').trim());
            return hasName && hasAdmNo;
          });
          const uniqueByAdmission = new Map();
          for (const docSnap of validDocs) {
            const data = docSnap.data();
            const admKey = String(data.admissionNo || docSnap.id).trim();
            if (!uniqueByAdmission.has(admKey)) {
              uniqueByAdmission.set(admKey, data);
            }
          }
          setOverviewData((prev: any) => ({
            ...prev,
            totalStudents: uniqueByAdmission.size,
          }));
        }
      },
      err => {
        console.warn('AdminDashboard students listener warning:', err);
      }
    );

    const unsubTeachers = safeOnSnapshot(
      collection(db, 'teachers'),
      snapshot => {
        setOverviewData((prev: any) => ({
          ...prev,
          totalTeachers: snapshot.size,
        }));
      },
      err => {
        console.warn('AdminDashboard teachers listener warning:', err);
      }
    );

    return () => {
      window.removeEventListener('madrasa_students_updated', handleStudentsUpdated);
      if (unsubStudents) unsubStudents();
      if (unsubTeachers) unsubTeachers();
    };
  }, []);

  const handleClearDemoData = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to clear all dummy / demo data?\n\n' +
      'This will purge:\n' +
      '• Sample students\n' +
      '• Demo mark entries\n' +
      '• Sample teachers\n\n' +
      'The Administrator account (@principal) will remain intact.\n' +
      'Do you wish to proceed?'
    );
    if (!confirmed) return;

    try {
      const res = await fetchWithAuth('/api/admin/clear-demo-data', {
        method: 'POST',
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to clear demo data');
      }
      const data = await res.json();
      alert(data.message || 'Demo data purged successfully!');
      window.location.reload();
    } catch (err: any) {
      alert(err.message || 'Failed to clear demo data');
    }
  };

  return (
    <div className="space-y-5">
      {/* Principal Hero Banner */}
      <div className="bg-gradient-to-br from-[#065f46] via-[#047857] to-[#059669] text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-md border-b-2 border-[#7CC21F] print:hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-100/90">
              <span className="font-semibold tracking-wide text-[#d9f4a6]">Principal Portal</span>
              <span aria-hidden="true" className="text-white/40">•</span>
              <span className="font-serif text-[#d9f4a6]" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span>
            </div>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight text-white leading-tight ${isMl ? 'font-ml' : ''}`}>
              <span className="font-medium text-emerald-100 mr-2">
                {isMl ? 'അസ്സലാമു അലൈക്കും,' : 'Assalamu Alaikum,'}
              </span>
              <span>{isMl && user?.nameMl ? user.nameMl : user?.name}</span>
            </h1>
            <p className="text-xs sm:text-[13px] text-emerald-50/90 leading-relaxed">
              {institutionSettings?.madrasaNameEn || institutionSettings?.institutionName || 'Madrasa Portal'}
              <span aria-hidden="true" className="mx-2 text-white/40">•</span>
              Islamic Education &amp; Digital Learning
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-full tabular-nums shadow-sm whitespace-nowrap">
              <Calendar className="w-4 h-4 text-[#d9f4a6] shrink-0" />
              Academic Year 2026–2027
            </span>
            {overviewData?.isPublished ? (
              <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-md border border-[#d9f4a6]/50 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm whitespace-nowrap">
                <Globe className="w-4 h-4 text-[#d9f4a6] shrink-0" />
                Results Published
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 bg-amber-400/20 backdrop-blur-md border border-amber-300/45 text-amber-50 text-xs sm:text-sm font-semibold px-4 py-2 rounded-full shadow-sm whitespace-nowrap">
                <Clock className="w-4 h-4 text-amber-300 shrink-0" />
                Results In Review
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs Bar */}
      <div
        {...navScrollProps}
        className="bg-[#047857] px-3 sm:px-4 py-2 rounded-2xl border border-[#7CC21F]/40 shadow-xl flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap scroll-smooth no-scrollbar scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none] text-xs font-bold print:hidden cursor-grab active:cursor-grabbing select-none"
      >
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{t.navDashboard}</span>
        </button>

        {(!user?.permissions || user.permissions.marksReports?.view !== false) && (
          <button
            onClick={() => setActiveTab('monitoring')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'monitoring'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navMarkMonitoring}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.marksReports?.view !== false) && (
          <button
            onClick={() => setActiveTab('reports')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navProgressReport}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.marksReports?.view !== false) && (
          <button
            onClick={() => setActiveTab('hikma_exam')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'hikma_exam'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-white shrink-0" />
            <span>Hikma Exam</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.academicExams?.view !== false) && (
          <button
            onClick={() => setActiveTab('exams')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'exams'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navExams}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.academicExams?.view !== false) && (
          <button
            onClick={() => setActiveTab('classes_subjects')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'classes_subjects'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navClassesSubjects}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.students?.view !== false) && (
          <button
            onClick={() => setActiveTab('students')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'students'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navStudents}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.teachers?.view !== false) && (
          <button
            onClick={() => setActiveTab('teachers')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'teachers'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navTeachers}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.students?.view !== false) && (
          <button
            onClick={() => setActiveTab('parents')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'parents'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navParents}</span>
          </button>
        )}

        {(!user?.permissions || user.permissions.feesCollections?.view !== false) && (
          <button
            onClick={() => setActiveTab('fees')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'fees'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navFees}</span>
          </button>
        )}

        <button
          onClick={() => setActiveTab('attendance')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'attendance'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{t.navAttendance || 'Attendance & Holidays'}</span>
        </button>

        <button
          onClick={() => setActiveTab('study_materials')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'study_materials'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{t.navStudyMaterials || 'Study Materials'}</span>
        </button>

        <button
          onClick={() => setActiveTab('time_table')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'time_table'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Time table</span>
        </button>

        <button
          onClick={() => setActiveTab('digital_diary')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'digital_diary'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <BookText className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Digital Diary</span>
        </button>

        <button
          onClick={() => setActiveTab('academic_calendar')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'academic_calendar'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Academic Calendar</span>
        </button>

        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'quiz'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5 text-white shrink-0" />
          <span>Quiz</span>
        </button>

        <button
          onClick={() => setActiveTab('lms')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'lms'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 text-white shrink-0" />
          <span>LMS</span>
        </button>

        <button
          onClick={() => setActiveTab('audit_logs')}
          className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
            activeTab === 'audit_logs'
              ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
              : 'text-white/90 hover:text-white hover:bg-white/15'
          }`}
        >
          <Shield className="w-3.5 h-3.5 text-white shrink-0" />
          <span>{t.navAuditLogs}</span>
        </button>

        {(!user?.permissions || user.permissions.settings?.view !== false) && (
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 shrink-0 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'bg-[#065f46] text-white shadow-xs ring-1 ring-[#7CC21F]/70 border-b-2 border-[#7CC21F]'
                : 'text-white/90 hover:text-white hover:bg-white/15'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-white shrink-0" />
            <span>{t.navSettings}</span>
          </button>
        )}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* 1. Compact 4-Column Institution KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => setActiveTab('students')}
              className="group text-left bg-white dashboard-crisp rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">Total Students</span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {overviewData?.totalStudents ?? 0}
                  </span>
                  <span className="text-xs text-slate-500 mt-0.5 block">Classes 1–9 active</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#047857] w-full">
                <span>Manage Students</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('teachers')}
              className="group text-left bg-white dashboard-crisp rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">Total Teachers</span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {overviewData?.totalTeachers ?? 0}
                  </span>
                  <span className="text-xs text-slate-500 mt-0.5 block">Faculty assigned</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#047857] w-full">
                <span>Manage Teachers</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('classes_subjects')}
              className="group text-left bg-white dashboard-crisp rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">Classes &amp; Grades</span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {overviewData?.totalClasses ?? 0}
                  </span>
                  <span className="text-xs text-slate-500 mt-0.5 block">Class 1 to Class 9</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Layers className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#047857] w-full">
                <span>Configure Classes</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('classes_subjects')}
              className="group text-left bg-white dashboard-crisp rounded-2xl p-4 border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3 w-full">
                <div>
                  <span className="text-[11px] font-semibold text-slate-500 block">Total Subjects</span>
                  <span className="text-2xl font-bold text-slate-900 tabular-nums mt-1 block">
                    {overviewData?.totalSubjects ?? 0}
                  </span>
                  <span className="text-xs text-slate-500 mt-0.5 block">50 max marks each</span>
                </div>
                <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#047857] w-full">
                <span>View Subjects</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </div>
            </button>
          </div>

          {/* 2. Compact Exam Valuation Pipeline Strip (6 balanced metrics) */}
          <div className="bg-white dashboard-crisp rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <h2 className="text-sm font-bold text-slate-900">Examination Progress</h2>
              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-xs font-semibold text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 cursor-pointer"
              >
                Open Mark Monitoring
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-left p-3 rounded-xl bg-slate-50/80 hover:bg-slate-100/80 transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-slate-500 block">Not Started</span>
                <span className="text-xl font-bold text-slate-700 tabular-nums mt-0.5 block">
                  {overviewData?.stats?.countNotStarted ?? 0}
                </span>
                <span className="text-[11px] text-slate-400">Uninitiated</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-left p-3 rounded-xl bg-amber-50/70 hover:bg-amber-100/70 transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-amber-800 block">In Progress</span>
                <span className="text-xl font-bold text-amber-900 tabular-nums mt-0.5 block">
                  {overviewData?.stats?.countDraft ?? 0}
                </span>
                <span className="text-[11px] text-amber-700/80">Teacher drafts</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-left p-3 rounded-xl bg-blue-50/70 hover:bg-blue-100/70 transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-blue-800 block">Submitted</span>
                <span className="text-xl font-bold text-blue-900 tabular-nums mt-0.5 block">
                  {overviewData?.stats?.countSubmitted ?? 0}
                </span>
                <span className="text-[11px] text-blue-700/80">Needs review</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-left p-3 rounded-xl bg-emerald-50/80 hover:bg-emerald-100/80 transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-emerald-800 block">Approved</span>
                <span className="text-xl font-bold text-emerald-900 tabular-nums mt-0.5 block">
                  {overviewData?.stats?.countApproved ?? 0}
                </span>
                <span className="text-[11px] text-emerald-700/80">Verified</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('monitoring')}
                className="text-left p-3 rounded-xl bg-purple-50/70 hover:bg-purple-100/70 transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-purple-800 block">Locked</span>
                <span className="text-xl font-bold text-purple-900 tabular-nums mt-0.5 block">
                  {overviewData?.stats?.countLocked ?? 0}
                </span>
                <span className="text-[11px] text-purple-700/80">Edit locked</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('exams')}
                className="text-left p-3 rounded-xl bg-[#047857] text-white hover:bg-[#065f46] transition cursor-pointer"
              >
                <span className="text-[11px] font-semibold text-[#d9f4a6] block">Results Status</span>
                <span className="text-base font-bold mt-1 block leading-tight">
                  {overviewData?.isPublished ? 'Published' : 'In Review'}
                </span>
                <span className="text-[11px] text-emerald-100/90 mt-0.5 block">
                  {overviewData?.isPublished ? 'Parent visible' : 'Hidden'}
                </span>
              </button>
            </div>
          </div>

          {/* 3. Categorized Quick Actions (Two perfectly balanced 3-column rows) */}
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight px-0.5">
              Academics &amp; Assessment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                onClick={() => setActiveTab('monitoring')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    Verify Submitted Marks
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Inspect sheets submitted by teachers, approve, lock, or return for correction.
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveTab('reports')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    Class Progress Reports &amp; Print
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Generate and print authentic A4 Progress Reports with Malayalam &amp; English translations.
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveTab('hikma_exam')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    HIKMA Model Exam
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Unified 3-model score sheet, rank calculation, and negative marking reporting across Classes 1–9.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-800 tracking-tight px-0.5">
              Administration &amp; Planning
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div
                onClick={() => setActiveTab('exams')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    Publish Examination Results
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Review the publication readiness checklist and publish or schedule for parents.
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveTab('digital_diary')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shrink-0">
                  <BookText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    Digital Diary
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Daily homework, classroom notes, and diary updates.
                  </p>
                </div>
              </div>

              <div
                onClick={() => setActiveTab('academic_calendar')}
                className="group bg-white dashboard-crisp p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-[#047857]/50 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer flex items-start gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-[#047857] transition-colors">
                    Academic Calendar
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    Institution schedules, examination dates, and annual events.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Recent Audit Logs Strip */}
          <div className="bg-white dashboard-crisp rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#047857] flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4" />
                </div>
                <span>Recent System Activity</span>
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('audit_logs')}
                className="text-xs font-semibold text-[#047857] hover:text-[#065f46] inline-flex items-center gap-1 cursor-pointer"
              >
                View Full Audit Trail
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {(overviewData?.recentLogs || []).length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No recent system activity recorded yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {(overviewData?.recentLogs || []).slice(0, 5).map((log: any) => (
                  <div key={log.id} className="py-2.5 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-800">{log.userName}</span>
                      <span className="text-slate-400 ml-1">({log.userRole})</span>
                      <span className="text-slate-600 ml-1.5">{log.details}</span>
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono tabular-nums whitespace-nowrap shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'monitoring' && <MarkMonitoring />}
      {visitedTabs.has('reports') && (
        <div className={activeTab === 'reports' ? 'block' : 'hidden'}>
          <BulkReportsPrint />
        </div>
      )}
      {visitedTabs.has('hikma_exam') && (
        <div className={activeTab === 'hikma_exam' ? 'block' : 'hidden'}>
          <HikmaAdminModule />
        </div>
      )}
      {activeTab === 'exams' && <ExamManagement />}
      {activeTab === 'classes_subjects' && <ClassSubjectConfig />}
      {activeTab === 'students' && <StudentManagement />}
      {activeTab === 'teachers' && <TeacherManagement />}
      {activeTab === 'parents' && <ParentManagement />}
      {activeTab === 'fees' && <FeeManagement />}
      {activeTab === 'attendance' && <AdminAttendanceView />}
      {activeTab === 'study_materials' && <StudyMaterialsManagement />}
      {activeTab === 'audit_logs' && <AuditLogsView />}
      {activeTab === 'settings' && <BackupSettings />}
      {activeTab === 'time_table' && <TimetableManager />}
      {activeTab === 'digital_diary' && (
        <PortalModuleEmptyView type="digital_diary" onBack={() => setActiveTab('overview')} isMl={isMl} />
      )}
      {activeTab === 'academic_calendar' && (
        <PortalModuleEmptyView type="academic_calendar" onBack={() => setActiveTab('overview')} isMl={isMl} />
      )}
      {activeTab === 'quiz' && (
        <PlaceholderView type="quiz" onBack={() => setActiveTab('overview')} />
      )}
      {activeTab === 'lms' && (
        <PlaceholderView type="lms" onBack={() => setActiveTab('overview')} />
      )}
      {activeTab === 'edit_profile' && (
        <ProfileEditView onBack={() => setActiveTab('overview')} />
      )}
    </div>
  );
};
