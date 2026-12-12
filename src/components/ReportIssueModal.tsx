import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Flag, X } from 'lucide-react';
import { ReportCategory, ReportSeverity } from '../types/marketplace';

export interface ReportDraftInput {
  targetType: 'listing' | 'order' | 'merchant';
  targetId: string;
  targetTitle: string;
  merchantId: string;
  merchantName: string;
  category: ReportCategory;
  severity: ReportSeverity;
  description: string;
}

interface ReportIssueModalProps {
  isOpen: boolean;
  targetType: 'listing' | 'order' | 'merchant';
  targetId: string;
  targetTitle: string;
  merchantId: string;
  merchantName: string;
  onClose: () => void;
  onSubmit: (draft: ReportDraftInput) => void;
}

const REPORT_CATEGORIES: { id: ReportCategory; suggestedSeverity: ReportSeverity }[] = [
  { id: 'Food Quality & Safety', suggestedSeverity: 'high' },
  { id: 'Misleading Price / Not Free', suggestedSeverity: 'medium' },
  { id: 'Store Closed Early', suggestedSeverity: 'medium' },
  { id: 'Missing Items', suggestedSeverity: 'medium' },
  { id: 'Hygiene Concern', suggestedSeverity: 'high' },
  { id: 'Other', suggestedSeverity: 'low' },
];

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  isOpen,
  targetType,
  targetId,
  targetTitle,
  merchantId,
  merchantName,
  onClose,
  onSubmit,
}) => {
  const [category, setCategory] = useState<ReportCategory>('Food Quality & Safety');
  const [severity, setSeverity] = useState<ReportSeverity>('high');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleCategorySelect = (cat: ReportCategory, suggested: ReportSeverity) => {
    setCategory(cat);
    setSeverity(suggested);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 8) {
      setError('Please describe the issue (at least 8 characters) so our team can review it.');
      return;
    }

    setError('');
    onSubmit({
      targetType,
      targetId,
      targetTitle,
      merchantId,
      merchantName,
      category,
      severity,
      description: description.trim(),
    });
    setSubmitted(true);
    window.setTimeout(() => {
      setSubmitted(false);
      setDescription('');
      onClose();
    }, 1100);
  };

  return (
    <div
      className="animate-overlay-fade fixed inset-0 z-[60] flex items-end justify-center bg-black/65 sm:items-center sm:p-4 dark:bg-black/80"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Report an issue"
    >
      <div
        className="animate-sheet-up max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-2xl dark:border dark:border-[#2A2D2A] dark:bg-[#161816]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-0.5 sm:hidden">
          <div className="h-1.5 w-10 rounded-full bg-[#DCD9D9] dark:bg-[#3A3E3A]" />
        </div>

        <div className="flex items-center justify-between border-b border-[#E5E5E5] px-5 py-3.5 dark:border-[#2A2D2A]">
          <div className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-[#E11900] dark:text-[#FCA5A5]" />
            <h2 className="font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
              Report an Issue
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#6B6B6B] hover:bg-[#F6F6F6] dark:text-[#A3A8A3] dark:hover:bg-[#1E211E] dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submitted ? (
          <div className="p-8 text-center">
            <div className="animate-success-pop mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#06C167] text-[#00210D]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="mt-3 font-display text-base font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
              Report Submitted
            </h3>
            <p className="mt-1 text-xs text-[#6B6B6B] dark:text-[#A3A8A3]">
              Thank you. Platform moderation will review this report shortly.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
          >
            <div className="rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 text-xs dark:border-[#2E322E] dark:bg-[#1E211E]">
              <p className="font-medium text-[#6B6B6B] dark:text-[#A3A8A3]">
                {targetType === 'order' ? `Order ${targetId}` : merchantName}
              </p>
              <p className="mt-0.5 font-display text-sm font-bold text-[#1A1A1A] dark:text-[#F5F5F5]">
                {targetTitle}
              </p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                What happened?
              </label>
              <div className="grid grid-cols-2 gap-2">
                {REPORT_CATEGORIES.map((item) => {
                  const active = category === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleCategorySelect(item.id, item.suggestedSeverity)}
                      className={`min-h-[38px] rounded-xl border px-2.5 py-1.5 text-left text-[11px] font-semibold transition-colors ${
                        active
                          ? 'border-black bg-black text-white dark:border-[#06C167] dark:bg-[#06C167] dark:text-[#00210D]'
                          : 'border-[#E5E5E5] bg-white text-[#4C4546] hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#C8CDC8] dark:hover:bg-[#272B27]'
                      }`}
                    >
                      {item.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                Urgency
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as ReportSeverity[]).map((level) => {
                  const active = severity === level;
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setSeverity(level)}
                      className={`min-h-[36px] rounded-lg border text-xs font-semibold capitalize transition-colors ${
                        active
                          ? level === 'high'
                            ? 'border-[#E11900] bg-[#E11900] text-white'
                            : level === 'medium'
                              ? 'border-[#FFB020] bg-[#FFB020] text-[#1A1A1A]'
                              : 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-[#0D0E0D]'
                          : 'border-[#E5E5E5] bg-[#F6F6F6] text-[#6B6B6B] dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#A3A8A3]'
                      }`}
                    >
                      {level}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1A1A1A] dark:text-[#F5F5F5]">
                Details
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share details such as wrong pricing, store closed early, or food condition..."
                className="w-full rounded-xl border border-[#E5E5E5] bg-[#F6F6F6] p-3 text-xs text-[#1A1A1A] focus:border-black focus:bg-white focus:outline-none dark:border-[#2E322E] dark:bg-[#1E211E] dark:text-[#F5F5F5] dark:placeholder:text-[#787F78] dark:focus:border-[#06C167] dark:focus:bg-[#141614]"
              />
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-[#E11900] dark:text-[#FCA5A5]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] flex-1 rounded-xl border border-[#E5E5E5] text-xs font-semibold text-[#4C4546] hover:bg-[#F6F6F6] dark:border-[#2E322E] dark:text-[#C8CDC8] dark:hover:bg-[#1E211E]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-xl bg-black font-display text-xs font-semibold text-white hover:bg-[#1B1B1B] dark:bg-[#06C167] dark:text-[#00210D] dark:hover:bg-[#05b05d]"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
