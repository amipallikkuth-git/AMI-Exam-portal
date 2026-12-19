import React from 'react';
import { BookText, CalendarDays } from 'lucide-react';
import { ParentPageHeader } from '../Parent/ParentPageHeader';

export type EmptyPortalModuleType = 'digital_diary' | 'academic_calendar';

interface PortalModuleEmptyViewProps {
  type: EmptyPortalModuleType;
  onBack: () => void;
  isMl?: boolean;
}

const MODULE_CONFIG: Record<
  EmptyPortalModuleType,
  {
    titleEn: string;
    titleMl: string;
    descriptionEn: string;
    descriptionMl: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  digital_diary: {
    titleEn: 'Digital Diary',
    titleMl: 'ഡിജിറ്റൽ ഡയറി',
    descriptionEn: 'Daily homework, classroom notes, and diary updates.',
    descriptionMl: 'ദൈനംദിന ഗൃഹപാഠങ്ങൾ, ക്ലാസ് കുറിപ്പുകൾ, ഡയറി വിവരങ്ങൾ.',
    icon: BookText,
  },
  academic_calendar: {
    titleEn: 'Academic Calendar',
    titleMl: 'അക്കാദമിക് കലണ്ടർ',
    descriptionEn: 'Institution schedules, examination dates, and annual events.',
    descriptionMl: 'സ്ഥാപനത്തിന്റെ സമയക്രമം, പരീക്ഷാ തീയതികൾ, വാർഷിക പരിപാടികൾ.',
    icon: CalendarDays,
  },
};

export const PortalModuleEmptyView: React.FC<PortalModuleEmptyViewProps> = ({
  type,
  onBack,
  isMl = false,
}) => {
  const config = MODULE_CONFIG[type];
  const Icon = config.icon;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-6">
      <ParentPageHeader
        icon={Icon}
        title={isMl ? config.titleMl : config.titleEn}
        description={isMl ? config.descriptionMl : config.descriptionEn}
        onBack={onBack}
      />

      <div className="py-12 flex flex-col items-center justify-center text-center">
        <div className="w-14 h-14 rounded-2xl bg-[#047857]/10 text-[#047857] border border-[#7CC21F]/40 flex items-center justify-center mx-auto mb-3">
          <Icon className="w-7 h-7" />
        </div>
        <p className="text-sm font-semibold text-slate-700">
          No data Published yet
        </p>
      </div>
    </div>
  );
};
