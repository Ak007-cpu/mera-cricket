import React, { useEffect, useMemo, useState } from 'react';
import { FetchedCricketNewsItem, NewsCategory } from '../../types/cricket';
import { useContent } from '../../context/ContentContext';
import { buildApiUrl, fetchPublicCricketNewsFeed } from '../../services/api';
import { ThemeToggleButton } from '../Common/ThemeToggleButton';
import { ArrowLeft, BookOpen, ExternalLink, Newspaper, Pin, Radio, X } from 'lucide-react';

import { LegalPageType } from '../Legal/LegalPages';
import { SiteFooter } from '../Common/SiteFooter';

interface NewsPageProps {
  siteName?: string;
  onBackToBroadcast: () => void;
  onOpenBlog: () => void;
  onOpenLegalPage?: (page: LegalPageType) => void;
}

type NewsPageFilter = 'All' | 'ODI' | 'T20' | 'Test' | NewsCategory;

interface UnifiedNewsArticle {
  id: string;
  title: string;
  description: string;
  body: string;
  imageUrl: string;
  date: string;
  category: NewsCategory;
  pinned: boolean;
  isBreaking: boolean;
  sourceLabel: string;
  articleUrl?: string;
}

const FILTER_OPTIONS: NewsPageFilter[] = [
  'All',
  'ODI',
  'T20',
  'Test',
  'International',
  'Domestic',
  'ICC',
  'Breaking',
  'Match Update',
  'Transfer',
  'General'
];

function matchesNewsPageFilter(item: UnifiedNewsArticle, filter: NewsPageFilter): boolean {
  if (filter === 'All') return true;
  if (filter === 'ODI' || filter === 'T20' || filter === 'Test') {
    const haystack = `${item.title} ${item.description} ${item.body || ''} ${item.category} ${item.sourceLabel}`;
    if (filter === 'ODI') {
      return /\b(odi|odis|one-day|one day|50-over|50 over|champions trophy|world cup)\b/i.test(haystack);
    }
    if (filter === 'T20') {
      return /\b(t20|t20i|t20s|twenty20|psl|ipl|bbl|sa20|cpl|bpl|ilt20|mlc|powerplay|franchise|super over)\b/i.test(haystack);
    }
    return /\b(test|tests|test match|wtc|world test championship|red-ball|red ball|ashes|five-day|first-class|day [1-5])\b/i.test(haystack);
  }
  return item.category === filter;
}

function resolveImg(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/')) return buildApiUrl(trimmed);
  return trimmed;
}

export const NewsPage: React.FC<NewsPageProps> = ({
  siteName = 'Live Cricket HD',
  onBackToBroadcast,
  onOpenBlog,
  onOpenLegalPage
}) => {
  const { news } = useContent();
  const [feedItems, setFeedItems] = useState<FetchedCricketNewsItem[]>([]);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [filter, setFilter] = useState<NewsPageFilter>('All');
  const [selectedArticle, setSelectedArticle] = useState<UnifiedNewsArticle | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchPublicCricketNewsFeed()
      .then((res) => {
        if (!mounted) return;
        setFeedItems(res.enabled ? res.items : []);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const allArticles = useMemo<UnifiedNewsArticle[]>(() => {
    const adminCards: UnifiedNewsArticle[] = news.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      body: item.body || item.description,
      imageUrl: resolveImg(item.featuredImageUrl || item.imageUrl),
      date: item.date,
      category: item.category,
      pinned: Boolean(item.pinned),
      isBreaking: Boolean(item.isBreaking),
      sourceLabel: 'Official Desk'
    }));

    const seenTitles = new Set(
      adminCards.map((c) => c.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48))
    );
    const seenIds = new Set(adminCards.map((c) => c.id));

    const autoCards: UnifiedNewsArticle[] = [];
    for (const f of feedItems) {
      const normTitle = f.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48);
      if (!normTitle || seenTitles.has(normTitle) || seenIds.has(f.id)) continue;
      seenTitles.add(normTitle);
      seenIds.add(f.id);
      autoCards.push({
        id: f.id,
        title: f.title,
        description: f.description,
        body: f.description,
        imageUrl: resolveImg(f.recommendedImageUrl || f.articleImageUrl || f.playerImageUrl),
        date: f.date,
        category: f.suggestedCategory,
        pinned: false,
        isBreaking: f.suggestedCategory === 'Breaking',
        sourceLabel: f.sourceName,
        articleUrl: f.articleUrl
      });
    }
    return [...adminCards, ...autoCards];
  }, [news, feedItems]);

  const filteredNews = useMemo(
    () => allArticles.filter((item) => matchesNewsPageFilter(item, filter)),
    [allArticles, filter]
  );

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const leadArticle = filteredNews[0] || null;
  const gridArticles = filteredNews.slice(1);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-[#030712] text-slate-950 dark:text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-300 dark:border-sky-400/15 bg-white/95 dark:bg-[#050c1d]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToBroadcast}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-sky-700 hover:text-slate-950 dark:text-sky-300 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Live Broadcast</span>
          </button>

          <span className="text-sm sm:text-base font-black text-slate-950 dark:text-white truncate">
            {siteName} News
          </span>

          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggleButton variant="broadcast" />
            <button
              type="button"
              onClick={onOpenBlog}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-amber-700 dark:text-slate-300 dark:hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <BookOpen className="w-4 h-4" />
              <span>Blog</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
              HD Live Cricket News &amp; Headlines
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
              Large-format cricket stories, breaking headlines, match reports, and live feed highlights.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 overflow-x-auto max-w-full shadow-xs dark:shadow-none">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setFilter(opt)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  filter === opt
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {filteredNews.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#0a1329]/80 border border-slate-300 dark:border-slate-800 p-10 text-center space-y-3 shadow-sm dark:shadow-none">
            <Newspaper className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-200">No updates published yet</h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Stay tuned for live cricket breaking updates and match highlights.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* CREX-Style Lead HD Headline */}
            {leadArticle && (
              <article
                onClick={() => setSelectedArticle(leadArticle)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedArticle(leadArticle);
                  }
                }}
                className={`group cursor-pointer rounded-2xl bg-white dark:bg-[#0a1329]/85 border overflow-hidden grid grid-cols-1 md:grid-cols-12 shadow-md dark:shadow-none transition-colors hover:border-sky-400 dark:hover:border-sky-400/50 text-left ${
                  leadArticle.pinned
                    ? 'border-amber-500/60 dark:border-amber-400/40'
                    : 'border-slate-300 dark:border-sky-400/20'
                }`}
              >
                <div className="md:col-span-7 aspect-video bg-slate-200 dark:bg-slate-950 overflow-hidden">
                  {leadArticle.imageUrl && !failedImages[leadArticle.id] ? (
                    <img
                      src={leadArticle.imageUrl}
                      alt={leadArticle.title}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(leadArticle.id)}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[#0d1c3d] to-sky-950 flex flex-col items-center justify-center text-sky-200/80 p-6">
                      <Newspaper className="w-10 h-10 mb-2 text-sky-300" />
                      <span className="text-xs font-bold uppercase tracking-wider">HD Cricket Lead Story</span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-5 p-5 sm:p-6 flex flex-col justify-between space-y-3">
                  <div className="space-y-2.5">
                    <div className="flex items-center flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-extrabold text-sky-700 dark:text-sky-300">{leadArticle.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{leadArticle.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{leadArticle.sourceLabel}</span>
                      {leadArticle.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                            <Pin className="w-3 h-3" /> Pinned
                          </span>
                        </>
                      )}
                      {leadArticle.isBreaking && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                            <Radio className="w-3 h-3" /> Breaking
                          </span>
                        </>
                      )}
                    </div>

                    <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                      {leadArticle.title}
                    </h2>
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-4">
                      {leadArticle.description || leadArticle.body}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between text-xs font-bold text-sky-700 dark:text-sky-400 border-t border-slate-200 dark:border-slate-800">
                    <span>Read Full Story &rarr;</span>
                  </div>
                </div>
              </article>
            )}

            {/* Big 16:9 HD Image Cards Grid */}
            {gridArticles.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {gridArticles.map((item) => {
                  const hasImage = Boolean(item.imageUrl && !failedImages[item.id]);
                  const fullBody = item.body || item.description;
                  const isLongBody = fullBody.length > 260;

                  return (
                    <article
                      key={item.id}
                      onClick={() => setSelectedArticle(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedArticle(item);
                        }
                      }}
                      className={`group cursor-pointer rounded-2xl bg-white dark:bg-[#0a1329]/80 border overflow-hidden flex flex-col shadow-sm dark:shadow-none transition-colors hover:border-sky-400 dark:hover:border-sky-400/50 text-left ${
                        item.pinned
                          ? 'border-amber-500/60 dark:border-amber-400/40'
                          : 'border-slate-300 dark:border-sky-400/20'
                      }`}
                    >
                      <div className="w-full aspect-video bg-slate-200 dark:bg-slate-950 overflow-hidden">
                        {hasImage ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(item.id)}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[#0d1c3d] to-sky-950 flex flex-col items-center justify-center text-sky-200/80 p-4">
                            <Newspaper className="w-8 h-8 mb-1.5 text-sky-300" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">HD Cricket News</span>
                          </div>
                        )}
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                            <span className="font-bold text-sky-700 dark:text-sky-300">{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{item.date}</span>
                            {item.pinned && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                                  <Pin className="w-3 h-3" /> Pinned
                                </span>
                              </>
                            )}
                            {item.isBreaking && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                                  <Radio className="w-3 h-3" /> Breaking
                                </span>
                              </>
                            )}
                          </div>

                          <h2 className="text-base sm:text-lg font-black text-slate-950 dark:text-white leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                            {item.title}
                          </h2>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-3">
                            {item.description || fullBody}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between text-xs font-bold">
                          <span className="text-slate-500 dark:text-slate-400 truncate font-semibold">
                            {item.sourceLabel}
                          </span>
                          <span className="text-sky-700 dark:text-sky-400 shrink-0">
                            {isLongBody ? 'Read Full Article →' : 'View Story →'}
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Full Article Modal */}
      {selectedArticle && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArticle(null)}
        >
          <div
            className="bg-white dark:bg-[#0a1329] border border-slate-300 dark:border-slate-700 rounded-2xl max-w-2xl w-full max-h-[88vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {selectedArticle.imageUrl && !failedImages[selectedArticle.id] && (
              <div className="aspect-video bg-slate-200 dark:bg-slate-950 relative overflow-hidden">
                <img
                  src={selectedArticle.imageUrl}
                  alt={selectedArticle.title}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(selectedArticle.id)}
                  className="w-full h-full object-cover object-center"
                />
                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  aria-label="Close article"
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-950/75 text-white flex items-center justify-center hover:bg-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-extrabold text-sky-700 dark:text-sky-300">{selectedArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{selectedArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.sourceLabel}</span>
                  {selectedArticle.pinned && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-semibold">
                        <Pin className="w-3 h-3" /> Pinned
                      </span>
                    </>
                  )}
                  {selectedArticle.isBreaking && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400 font-bold">
                        <Radio className="w-3 h-3" /> Breaking
                      </span>
                    </>
                  )}
                </div>

                {(!selectedArticle.imageUrl || failedImages[selectedArticle.id]) && (
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    aria-label="Close article"
                    className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-slate-950 dark:text-white leading-snug">
                {selectedArticle.title}
              </h2>

              <div className="text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedArticle.body || selectedArticle.description}
              </div>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                {selectedArticle.articleUrl ? (
                  <a
                    href={selectedArticle.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 dark:text-sky-300 hover:underline"
                  >
                    <span>Read Full Story on {selectedArticle.sourceLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Published via {selectedArticle.sourceLabel}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedArticle(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 text-xs font-bold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white/70 dark:bg-slate-950/70 border-t border-slate-300 dark:border-slate-800 py-3 px-4 sm:px-6">
        <SiteFooter
          siteName={siteName}
          subtitle="HD Live Cricket News"
          maxWidthClass="max-w-5xl"
          onOpenLegalPage={onOpenLegalPage}
        />
      </div>
    </div>
  );
};
