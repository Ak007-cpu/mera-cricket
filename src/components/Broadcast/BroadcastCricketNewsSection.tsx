import React, { useEffect, useMemo, useState } from 'react';
import { CricketNewsSettings, FetchedCricketNewsItem, NewsCategory } from '../../types/cricket';
import { useContent } from '../../context/ContentContext';
import { buildApiUrl, fetchPublicCricketNewsFeed } from '../../services/api';
import { ArrowRight, ExternalLink, Newspaper, Pin, Radio, Search, X } from 'lucide-react';

interface BroadcastCricketNewsSectionProps {
  onOpenNews?: () => void;
  isDemoPreview?: boolean;
}

interface DisplayNewsCard {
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
  playerName?: string;
  teamCode?: string;
  articleUrl?: string;
  isAdminPublished: boolean;
}

export type CricketNewsFilter = 'Latest' | 'ODI' | 'T20' | 'Test' | 'Breaking';

const NEWS_FILTER_OPTIONS: CricketNewsFilter[] = ['Latest', 'ODI', 'T20', 'Test', 'Breaking'];

function matchesNewsFilter(card: DisplayNewsCard, filter: CricketNewsFilter): boolean {
  if (filter === 'Latest') return true;
  if (filter === 'Breaking') {
    return card.isBreaking || card.category === 'Breaking' || /\bbreaking\b/i.test(card.title);
  }
  const haystack = `${card.title} ${card.description} ${card.body} ${card.category} ${card.sourceLabel}`;
  if (filter === 'ODI') {
    return /\b(odi|odis|one-day|one day|50-over|50 over|champions trophy|world cup)\b/i.test(haystack);
  }
  if (filter === 'T20') {
    return /\b(t20|t20i|t20s|twenty20|psl|ipl|bbl|sa20|cpl|bpl|ilt20|mlc|powerplay|franchise|super over)\b/i.test(haystack);
  }
  if (filter === 'Test') {
    return /\b(test|tests|test match|wtc|world test championship|red-ball|red ball|ashes|five-day|first-class|day [1-5])\b/i.test(haystack);
  }
  return true;
}

function matchesSearchQuery(card: DisplayNewsCard, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const searchable = [
    card.title,
    card.description,
    card.body,
    card.category,
    card.playerName || '',
    card.teamCode || '',
    card.sourceLabel
  ]
    .join(' ')
    .toLowerCase();
  return tokens.every((token) => searchable.includes(token));
}

function resolveDisplayImageUrl(raw?: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/')) {
    return buildApiUrl(trimmed);
  }
  return trimmed;
}

const ImageFallback: React.FC<{ title: string; compact?: boolean }> = ({ title, compact = false }) => (
  <div className="w-full h-full bg-gradient-to-br from-slate-800 via-[#0d1c3d] to-sky-950 flex flex-col items-center justify-center text-sky-200/80 p-3 text-center">
    <Newspaper className={compact ? 'w-5 h-5 mb-1 text-sky-300' : 'w-9 h-9 mb-2 text-sky-300'} />
    {!compact && (
      <span className="text-[11px] font-bold uppercase tracking-wider text-sky-200/75 line-clamp-2 max-w-[220px]">
        {title || 'HD Cricket Headline'}
      </span>
    )}
  </div>
);

export const BroadcastCricketNewsSection: React.FC<BroadcastCricketNewsSectionProps> = ({
  onOpenNews,
  isDemoPreview = false
}) => {
  const { news } = useContent();
  const [feedItems, setFeedItems] = useState<FetchedCricketNewsItem[]>([]);
  const [feedSettings, setFeedSettings] = useState<CricketNewsSettings | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedArticle, setSelectedArticle] = useState<DisplayNewsCard | null>(null);
  const [activeFilter, setActiveFilter] = useState<CricketNewsFilter>('Latest');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isDemoPreview) return;
    let mounted = true;

    const loadFeed = () => {
      fetchPublicCricketNewsFeed()
        .then((res) => {
          if (!mounted) return;
          setFeedSettings(res.settings);
          setFeedItems(res.enabled ? res.items : []);
        })
        .catch(() => {});
    };

    loadFeed();
    const timer = setInterval(loadFeed, 180_000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, [isDemoPreview]);

  const allCards = useMemo<DisplayNewsCard[]>(() => {
    const adminCards: DisplayNewsCard[] = news.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      body: item.body || item.description,
      imageUrl: resolveDisplayImageUrl(item.featuredImageUrl || item.imageUrl),
      date: item.date,
      category: item.category,
      pinned: item.pinned,
      isBreaking: item.isBreaking,
      sourceLabel: 'Official Desk',
      isAdminPublished: true
    }));

    const seenTitles = new Set(
      adminCards.map((c) => c.title.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 48))
    );
    const seenIds = new Set(adminCards.map((c) => c.id));

    const autoCards: DisplayNewsCard[] = [];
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
        imageUrl: resolveDisplayImageUrl(f.recommendedImageUrl || f.articleImageUrl || f.playerImageUrl),
        date: f.date,
        category: f.suggestedCategory,
        pinned: false,
        isBreaking: f.suggestedCategory === 'Breaking',
        sourceLabel: f.sourceName,
        playerName: f.matchedPlayerName,
        teamCode: f.matchedTeamCode,
        articleUrl: f.articleUrl,
        isAdminPublished: false
      });
    }

    return [...adminCards, ...autoCards];
  }, [news, feedItems]);

  const searchMatchedCards = useMemo(
    () => allCards.filter((card) => matchesSearchQuery(card, searchQuery)),
    [allCards, searchQuery]
  );

  const filterCounts = useMemo(() => {
    const counts: Record<CricketNewsFilter, number> = {
      Latest: searchMatchedCards.length,
      ODI: 0,
      T20: 0,
      Test: 0,
      Breaking: 0
    };
    for (const card of searchMatchedCards) {
      if (matchesNewsFilter(card, 'ODI')) counts.ODI += 1;
      if (matchesNewsFilter(card, 'T20')) counts.T20 += 1;
      if (matchesNewsFilter(card, 'Test')) counts.Test += 1;
      if (matchesNewsFilter(card, 'Breaking')) counts.Breaking += 1;
    }
    return counts;
  }, [searchMatchedCards]);

  const cards = useMemo(() => {
    const maxDisplay = Math.max(8, news.length + (feedSettings?.maxItems || 8));
    const filtered = searchMatchedCards.filter((card) => matchesNewsFilter(card, activeFilter));
    return filtered.slice(0, maxDisplay);
  }, [searchMatchedCards, activeFilter, news.length, feedSettings?.maxItems]);

  const trimmedQuery = searchQuery.trim();
  const hasActiveCriteria = activeFilter !== 'Latest' || trimmedQuery.length > 0;

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const heroCard = cards[0] || null;
  const sideLeadCards = cards.length > 1 ? cards.slice(1, 4) : [];
  const gridCards = cards.length > 4 ? cards.slice(4) : [];

  return (
    <section
      aria-label="HD Cricket Headlines and Stories"
      className="bg-white/95 dark:bg-[#0a1329]/90 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-2xl p-4 sm:p-5 shadow-md dark:shadow-xl space-y-4"
    >
      {/* Header & Category Filter Controls */}
      <div className="flex flex-col gap-3 border-b border-slate-200 dark:border-slate-800 pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-500/15 border border-sky-300 dark:border-sky-400/40 flex items-center justify-center shrink-0">
              <Newspaper className="w-4 h-4 text-sky-700 dark:text-sky-300" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-950 dark:text-white truncate">
                HD Cricket Headlines &amp; Stories
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 truncate">
                Large-format HD cricket news, match stories, and verified headlines
              </p>
            </div>
          </div>

          {onOpenNews && (
            <a
              href="?page=news"
              onClick={(e) => {
                e.preventDefault();
                onOpenNews();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-sky-500/15 hover:bg-sky-100 dark:hover:bg-sky-500/25 border border-sky-300 dark:border-sky-400/40 text-xs font-bold text-sky-900 dark:text-sky-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>All News</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        {/* Category Filter Tabs & Keyword Search */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap min-w-0">
            <div
              role="tablist"
              aria-label="Filter cricket news by category"
              className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 overflow-x-auto max-w-full"
            >
              {NEWS_FILTER_OPTIONS.map((filter) => {
                const isActive = activeFilter === filter;
                const count = filterCounts[filter];
                return (
                  <button
                    key={filter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(filter)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 min-h-[34px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      isActive
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-700 hover:text-slate-950 hover:bg-white/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/80'
                    }`}
                  >
                    <span>{filter}</span>
                    <span
                      className={`text-[10px] font-semibold tabular-nums ${
                        isActive ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums hidden sm:inline whitespace-nowrap">
              {cards.length} {cards.length === 1 ? 'story' : 'stories'}
              {activeFilter !== 'Latest' ? ` · ${activeFilter}` : ''}
            </span>
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search headlines, players, teams..."
              aria-label="Search cricket news headlines"
              className="w-full min-h-[40px] pl-9 pr-9 py-2 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 appearance-none [&::-webkit-search-cancel-button]:hidden transition-colors"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear news search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* CREX-Style Hero Split + Full-Width HD Image Headline Grid */}
      {cards.length === 0 ? (
        <div className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-300 dark:border-slate-800 p-6 text-center space-y-2.5">
          <Newspaper className="w-7 h-7 text-slate-400 dark:text-slate-600 mx-auto" />
          <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">
            {allCards.length > 0 && hasActiveCriteria
              ? trimmedQuery
                ? `No headlines match "${trimmedQuery}"${activeFilter !== 'Latest' ? ` in ${activeFilter}` : ''}`
                : `No ${activeFilter} cricket stories available right now`
              : 'Abhi koi Cricket News publish nahi hui hai'}
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400">
            {allCards.length > 0 && hasActiveCriteria
              ? 'Try another keyword or reset your filters to view all published and live feed stories.'
              : 'Studio Admin → News Management tab se custom articles add karein ya CREX Live Source se auto-fetch ON karein.'}
          </p>
          {allCards.length > 0 && hasActiveCriteria && (
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {trimmedQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 text-xs font-bold transition-colors"
                >
                  Clear Search
                </button>
              )}
              {activeFilter !== 'Latest' && (
                <button
                  type="button"
                  onClick={() => setActiveFilter('Latest')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-colors"
                >
                  Show Latest News
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {/* 1. CREX Top Hero Split */}
          {heroCard && (
            <div className={`grid grid-cols-1 ${sideLeadCards.length > 0 ? 'lg:grid-cols-12' : ''} gap-4`}>
              {/* Left Lead Hero Card (Full 16:9 HD Photo + Dark Gradient Overlay) */}
              <article
                onClick={() => setSelectedArticle(heroCard)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedArticle(heroCard);
                  }
                }}
                className={`${
                  sideLeadCards.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
                } group cursor-pointer relative rounded-2xl overflow-hidden border border-slate-300 dark:border-slate-700/80 bg-slate-950 aspect-video shadow-md hover:border-sky-400 transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500`}
              >
                {heroCard.imageUrl && !failedImages[heroCard.id] ? (
                  <img
                    src={heroCard.imageUrl}
                    alt={heroCard.title}
                    referrerPolicy="no-referrer"
                    onError={() => markImageFailed(heroCard.id)}
                    className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
                  />
                ) : (
                  <ImageFallback title={heroCard.title} />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent"
                />

                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-1.5">
                  <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-semibold text-slate-200">
                    <span className="font-extrabold uppercase tracking-wider text-sky-300">
                      {heroCard.category}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-slate-300">{heroCard.date}</span>
                    {heroCard.sourceLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-300">{heroCard.sourceLabel}</span>
                      </>
                    )}
                    {heroCard.pinned && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-300 font-bold">
                          <Pin className="w-3 h-3" /> Pinned
                        </span>
                      </>
                    )}
                    {heroCard.isBreaking && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-rose-400 font-black uppercase">
                          <Radio className="w-3 h-3" /> Breaking
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="text-base sm:text-xl lg:text-2xl font-black text-white leading-tight line-clamp-2 group-hover:text-sky-300 transition-colors">
                    {heroCard.title}
                  </h3>

                  {heroCard.description && (
                    <p className="hidden sm:line-clamp-2 text-xs text-slate-200/90 leading-relaxed max-w-2xl">
                      {heroCard.description}
                    </p>
                  )}
                </div>
              </article>

              {/* Right Column: Top 3 CREX Wide-Thumbnail Side Headlines */}
              {sideLeadCards.length > 0 && (
                <div className="lg:col-span-5 flex flex-col justify-between gap-3">
                  {sideLeadCards.map((card, idx) => {
                    const hasImage = Boolean(card.imageUrl && !failedImages[card.id]);
                    return (
                      <article
                        key={`${card.id}_side_${idx}`}
                        onClick={() => setSelectedArticle(card)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedArticle(card);
                          }
                        }}
                        className={`group cursor-pointer rounded-xl border p-2.5 sm:p-3 transition-colors flex gap-3 items-center text-left flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          card.pinned
                            ? 'bg-amber-50/70 dark:bg-amber-500/5 border-amber-400/70 dark:border-amber-400/40 hover:border-amber-500'
                            : 'bg-slate-50/90 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500/60'
                        }`}
                      >
                        <div className="w-28 sm:w-36 aspect-video rounded-lg overflow-hidden bg-slate-200 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 shrink-0">
                          {hasImage ? (
                            <img
                              src={card.imageUrl}
                              alt={card.title}
                              referrerPolicy="no-referrer"
                              onError={() => markImageFailed(card.id)}
                              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <ImageFallback title={card.title} compact />
                          )}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center flex-wrap gap-1 text-[10px] text-slate-600 dark:text-slate-400">
                            <span className="font-extrabold text-sky-700 dark:text-sky-300 uppercase">
                              {card.category}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{card.date}</span>
                            {card.isBreaking && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-rose-600 dark:text-rose-400 font-black uppercase">
                                  Breaking
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                            {card.title}
                          </h3>

                          <div className="flex items-center justify-between gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-semibold">
                            <span className="truncate">{card.sourceLabel}</span>
                            <span className="text-sky-700 dark:text-sky-400 shrink-0 font-bold">
                              Read &rarr;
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

          {/* 2. Full-Width 16:9 HD Thumbnail Grid Cards Below */}
          {gridCards.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {gridCards.map((card, cardIdx) => {
                const hasImage = Boolean(card.imageUrl && !failedImages[card.id]);
                return (
                  <article
                    key={`${card.id}_${cardIdx}`}
                    onClick={() => setSelectedArticle(card)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedArticle(card);
                      }
                    }}
                    className={`group cursor-pointer rounded-2xl border overflow-hidden transition-colors flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                      card.pinned
                        ? 'bg-amber-50/70 dark:bg-amber-500/5 border-amber-400/70 dark:border-amber-400/40 hover:border-amber-500 dark:hover:border-amber-300/70'
                        : 'bg-slate-50/90 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500/50'
                    }`}
                  >
                    <div className="w-full aspect-video bg-slate-200 dark:bg-slate-900 overflow-hidden relative">
                      {hasImage ? (
                        <img
                          src={card.imageUrl}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(card.id)}
                          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <ImageFallback title={card.title} />
                      )}
                    </div>

                    <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                      <div className="space-y-1.5">
                        <div className="flex items-center flex-wrap gap-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                          <span className="font-extrabold text-sky-700 dark:text-sky-300">
                            {card.category}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[10px]">{card.date}</span>
                          {card.pinned && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 text-amber-700 dark:text-amber-300 font-bold">
                                <Pin className="w-3 h-3" /> Pinned
                              </span>
                            </>
                          )}
                          {card.isBreaking && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 text-rose-600 dark:text-rose-400 font-black uppercase">
                                <Radio className="w-3 h-3" /> Breaking
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="text-sm sm:text-base font-black text-slate-950 dark:text-white leading-snug line-clamp-2 group-hover:text-sky-700 dark:group-hover:text-sky-300 transition-colors">
                          {card.title}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                          {card.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400 font-semibold border-t border-slate-200/70 dark:border-slate-800/80">
                        <span className="truncate">
                          {card.playerName ? `${card.playerName}${card.teamCode ? ` (${card.teamCode})` : ''}` : card.sourceLabel}
                        </span>
                        <span className="text-sky-700 dark:text-sky-400 shrink-0 font-bold">
                          Read &rarr;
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

      {/* Clean Article Reader Modal */}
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

            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-extrabold text-sky-700 dark:text-sky-300">
                    {selectedArticle.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{selectedArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedArticle.playerName || selectedArticle.sourceLabel}</span>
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

              <h3 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white leading-snug">
                {selectedArticle.title}
              </h3>

              <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {selectedArticle.body || selectedArticle.description}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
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

                <div className="flex items-center gap-2">
                  {onOpenNews && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedArticle(null);
                        onOpenNews();
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold"
                    >
                      Open News Page
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(null)}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-200 text-xs font-bold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
