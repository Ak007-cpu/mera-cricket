import React from 'react';
import { LegalPageType } from '../Legal/LegalPages';

interface SiteFooterProps {
  siteName?: string;
  subtitle?: string;
  maxWidthClass?: string;
  compact?: boolean;
  showEditorialLinks?: boolean;
  onOpenLegalPage?: (page: LegalPageType) => void;
  onOpenNews?: () => void;
  onOpenBlog?: () => void;
  leftSlot?: React.ReactNode;
  centerSlot?: React.ReactNode;
}

const LEGAL_LINKS: Array<{ page: LegalPageType; label: string }> = [
  { page: 'about', label: 'About' },
  { page: 'contact', label: 'Contact' },
  { page: 'privacy', label: 'Privacy Policy' },
  { page: 'terms', label: 'Terms' },
  { page: 'disclaimer', label: 'Disclaimer' }
];

export const SiteFooter: React.FC<SiteFooterProps> = ({
  siteName = 'Live Cricket HD',
  subtitle,
  maxWidthClass = 'max-w-[1520px]',
  compact = false,
  showEditorialLinks = false,
  onOpenLegalPage,
  onOpenNews,
  onOpenBlog,
  leftSlot,
  centerSlot
}) => {
  return (
    <footer
      className={`relative z-10 w-full mx-auto border-t border-slate-300 dark:border-slate-800 ${
        compact
          ? 'pt-2.5 pb-1 text-[11px] text-slate-600 dark:text-slate-400 flex flex-col items-center gap-1.5 text-center'
          : `${maxWidthClass} pt-3 pb-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 flex flex-col lg:flex-row items-center justify-between gap-2.5 shrink-0`
      }`}
    >
      <div className="flex items-center gap-2.5 flex-wrap justify-center lg:justify-start">
        {leftSlot ? (
          leftSlot
        ) : (
          <span className="text-slate-900 dark:text-slate-200 font-semibold">
            {siteName}
            {subtitle ? ` ${subtitle}` : ''}
          </span>
        )}
      </div>

      {centerSlot}

      <nav
        aria-label="Footer Navigation"
        className={`flex items-center flex-wrap justify-center font-medium text-slate-700 dark:text-slate-300 ${
          compact ? 'gap-x-3 gap-y-1' : 'gap-x-5 gap-y-1.5'
        }`}
      >
        {showEditorialLinks && (
          <>
            <a
              href="?page=news"
              onClick={(e) => {
                if (onOpenNews) {
                  e.preventDefault();
                  onOpenNews();
                }
              }}
              className="hover:text-sky-700 dark:hover:text-sky-300 transition-colors"
            >
              News
            </a>
            <a
              href="?page=blog"
              onClick={(e) => {
                if (onOpenBlog) {
                  e.preventDefault();
                  onOpenBlog();
                }
              }}
              className="hover:text-amber-700 dark:hover:text-amber-300 transition-colors"
            >
              Blog
            </a>
          </>
        )}
        {LEGAL_LINKS.map((item) => (
          <a
            key={item.page}
            href={`?page=${item.page}`}
            onClick={(e) => {
              if (onOpenLegalPage) {
                e.preventDefault();
                onOpenLegalPage(item.page);
              }
            }}
            className="hover:text-slate-950 dark:hover:text-white transition-colors"
          >
            {item.label}
          </a>
        ))}
      </nav>
    </footer>
  );
};
