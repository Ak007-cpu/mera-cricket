import React, { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';
import { LegalPageType } from '../Legal/LegalPages';

const COOKIE_CONSENT_KEY = 'crex_cookie_consent';

interface CookieConsentBannerProps {
  isMobileLayout?: boolean;
  onOpenPrivacyPolicy?: (page: LegalPageType) => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  isMobileLayout = false,
  onOpenPrivacyPolicy
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(COOKIE_CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleChoice = (choice: 'accepted' | 'essential') => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, choice);
    } catch {}
    setVisible(false);
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie Consent"
      className={`fixed z-40 left-3 right-3 ${
        isMobileLayout ? 'bottom-16 max-w-md mx-auto' : 'bottom-3 max-w-2xl mx-auto'
      } rounded-2xl border border-slate-300 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-2xl px-4 py-3 text-xs text-slate-700 dark:text-slate-300`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Cookie className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            We use essential cookies and third-party advertising cookies (including Google AdSense) to improve your experience and serve relevant content.{' '}
            <a
              href="?page=privacy"
              onClick={(e) => {
                if (onOpenPrivacyPolicy) {
                  e.preventDefault();
                  onOpenPrivacyPolicy('privacy');
                }
              }}
              className="font-semibold text-blue-700 dark:text-blue-400 underline hover:text-blue-900 dark:hover:text-blue-300"
            >
              Privacy Policy
            </a>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 justify-end">
          <button
            type="button"
            onClick={() => handleChoice('essential')}
            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold transition-colors whitespace-nowrap"
          >
            Essential Only
          </button>
          <button
            type="button"
            onClick={() => handleChoice('accepted')}
            className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition-colors whitespace-nowrap shadow-sm"
          >
            Accept
          </button>
        </div>
      </div>
    </aside>
  );
};
