import React from 'react';
import { ArrowLeft } from 'lucide-react';

export interface ParentPageHeaderProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  onBack?: () => void;
  showDivider?: boolean;
  className?: string;
}

export const ParentPageHeader: React.FC<ParentPageHeaderProps> = ({
  icon: Icon,
  title,
  description,
  onBack,
  showDivider = true,
  className = '',
}) => {
  return (
    <div
      className={`flex items-start justify-between gap-3 ${
        showDivider ? 'border-b border-[#7CC21F]/40 pb-4' : ''
      } ${className}`}
    >
      {/* Left Group: Icon Box + Stacked Title & Description */}
      <div className="flex items-start gap-3 min-w-0">
        <div className="w-11 h-11 rounded-xl bg-[#047857] text-white border-b-2 border-[#7CC21F] flex items-center justify-center shrink-0 shadow-xs">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <h2 className="font-sans text-lg font-bold text-slate-900 leading-tight">
            {title}
          </h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            {description}
          </p>
        </div>
      </div>

      {/* Right Side: Icon-Only Back Button */}
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Home"
          title="Back to Home"
          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition shrink-0 cursor-pointer active:scale-95 print:hidden"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
