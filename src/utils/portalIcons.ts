import React from 'react';
import {
  Home,
  Award,
  CalendarCheck,
  CreditCard,
  Users,
  Clock,
  Sparkles,
  BookOpen,
  GraduationCap,
  HelpCircle,
  BookText,
  CalendarDays,
  Newspaper,
  Bell,
  PhoneCall,
  Layers,
  Eye,
  FileText,
  Calendar,
  Shield,
  Settings,
} from 'lucide-react';
import { UserRole } from '../types';

export type PortalIconComponent = React.ComponentType<{ className?: string }>;

/**
 * Single shared source of truth mapping every portal module tabKey to its
 * canonical Lucide icon component. Reused across NavigationDrawer,
 * PWABottomNav, and Dashboard tabs/tiles so icons stay strictly 1-to-1.
 */
export const PORTAL_ICONS: Record<UserRole, Record<string, PortalIconComponent>> = {
  parent: {
    home: Home,
    attendance: CalendarCheck,
    time_table: Clock,
    report: Award,
    hikma_exam: Sparkles,
    fees: CreditCard,
    study_materials: BookOpen,
    lms: GraduationCap,
    quiz: HelpCircle,
    digital_diary: BookText,
    academic_calendar: CalendarDays,
    news: Newspaper,
    notification: Bell,
    contact: PhoneCall,
    about: Sparkles,
  },
  teacher: {
    home: Home,
    my_class: Users,
    time_table: Clock,
    digital_diary: BookText,
    academic_calendar: CalendarDays,
    attendance: CalendarCheck,
    mark_entry: BookOpen,
    result: FileText,
    hikma_exam: Award,
    quiz: HelpCircle,
    study_materials: BookOpen,
    lms: GraduationCap,
    fees: CreditCard,
    special_fees: CreditCard,
    news: Newspaper,
    notification: Bell,
    contact: PhoneCall,
    about: Sparkles,
  },
  admin: {
    overview: Layers,
    monitoring: Eye,
    reports: FileText,
    hikma_exam: Award,
    exams: Calendar,
    classes_subjects: BookOpen,
    students: GraduationCap,
    teachers: Users,
    parents: Users,
    fees: CreditCard,
    attendance: CalendarCheck,
    study_materials: BookOpen,
    time_table: Clock,
    digital_diary: BookText,
    academic_calendar: CalendarDays,
    quiz: HelpCircle,
    lms: GraduationCap,
    audit_logs: Shield,
    settings: Settings,
  },
};

export function getPortalIcon(role: UserRole, tabKey: string): PortalIconComponent {
  return PORTAL_ICONS[role]?.[tabKey] || Home;
}
