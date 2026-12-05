// Comprehensive Team Flag and Crest Resolver for International and League Cricket

export interface TeamFlagInfo {
  code: string;
  name: string;
  isoCode?: string;
  flagUrl: string;
  primaryColor: string;
  secondaryColor: string;
  isFranchise?: boolean;
}

// ISO country codes mapped to FlagCDN
export const NATIONAL_TEAM_MAP: Record<string, { iso: string; name: string; primary: string; secondary: string }> = {
  // Full Members
  'IND': { iso: 'in', name: 'India', primary: '#0078FF', secondary: '#FF9933' },
  'INDIA': { iso: 'in', name: 'India', primary: '#0078FF', secondary: '#FF9933' },
  'AUS': { iso: 'au', name: 'Australia', primary: '#FFCD00', secondary: '#005522' },
  'AUSTRALIA': { iso: 'au', name: 'Australia', primary: '#FFCD00', secondary: '#005522' },
  'ENG': { iso: 'gb-eng', name: 'England', primary: '#00205B', secondary: '#C8102E' },
  'ENGLAND': { iso: 'gb-eng', name: 'England', primary: '#00205B', secondary: '#C8102E' },
  'PAK': { iso: 'pk', name: 'Pakistan', primary: '#006629', secondary: '#FFFFFF' },
  'PAKISTAN': { iso: 'pk', name: 'Pakistan', primary: '#006629', secondary: '#FFFFFF' },
  'SA': { iso: 'za', name: 'South Africa', primary: '#007A4D', secondary: '#FFB612' },
  'RSA': { iso: 'za', name: 'South Africa', primary: '#007A4D', secondary: '#FFB612' },
  'SOUTH AFRICA': { iso: 'za', name: 'South Africa', primary: '#007A4D', secondary: '#FFB612' },
  'NZ': { iso: 'nz', name: 'New Zealand', primary: '#000000', secondary: '#FFFFFF' },
  'NEW ZEALAND': { iso: 'nz', name: 'New Zealand', primary: '#000000', secondary: '#FFFFFF' },
  'BAN': { iso: 'bd', name: 'Bangladesh', primary: '#006A4E', secondary: '#F42A41' },
  'BANGLADESH': { iso: 'bd', name: 'Bangladesh', primary: '#006A4E', secondary: '#F42A41' },
  'BD': { iso: 'bd', name: 'Bangladesh', primary: '#006A4E', secondary: '#F42A41' },
  'SL': { iso: 'lk', name: 'Sri Lanka', primary: '#1A365D', secondary: '#F59E0B' },
  'SRI LANKA': { iso: 'lk', name: 'Sri Lanka', primary: '#1A365D', secondary: '#F59E0B' },
  'AFG': { iso: 'af', name: 'Afghanistan', primary: '#000000', secondary: '#D32011' },
  'AFGHANISTAN': { iso: 'af', name: 'Afghanistan', primary: '#000000', secondary: '#D32011' },
  'IRE': { iso: 'ie', name: 'Ireland', primary: '#169B62', secondary: '#FF883E' },
  'IRELAND': { iso: 'ie', name: 'Ireland', primary: '#169B62', secondary: '#FF883E' },
  'ZIM': { iso: 'zw', name: 'Zimbabwe', primary: '#006400', secondary: '#FFD700' },
  'ZIMBABWE': { iso: 'zw', name: 'Zimbabwe', primary: '#006400', secondary: '#FFD700' },

  // Associate & Emerging Members
  'SCO': { iso: 'gb-sct', name: 'Scotland', primary: '#005EB8', secondary: '#FFFFFF' },
  'SCOTLAND': { iso: 'gb-sct', name: 'Scotland', primary: '#005EB8', secondary: '#FFFFFF' },
  'NED': { iso: 'nl', name: 'Netherlands', primary: '#FF4F00', secondary: '#21468B' },
  'NETHERLANDS': { iso: 'nl', name: 'Netherlands', primary: '#FF4F00', secondary: '#21468B' },
  'USA': { iso: 'us', name: 'United States', primary: '#002868', secondary: '#BF0A30' },
  'UNITED STATES': { iso: 'us', name: 'United States', primary: '#002868', secondary: '#BF0A30' },
  'NEP': { iso: 'np', name: 'Nepal', primary: '#DC143C', secondary: '#003893' },
  'NEPAL': { iso: 'np', name: 'Nepal', primary: '#DC143C', secondary: '#003893' },
  'OMA': { iso: 'om', name: 'Oman', primary: '#C8102E', secondary: '#008000' },
  'OMAN': { iso: 'om', name: 'Oman', primary: '#C8102E', secondary: '#008000' },
  'CAN': { iso: 'ca', name: 'Canada', primary: '#FF0000', secondary: '#FFFFFF' },
  'CANADA': { iso: 'ca', name: 'Canada', primary: '#FF0000', secondary: '#FFFFFF' },
  'NAM': { iso: 'na', name: 'Namibia', primary: '#002F6C', secondary: '#C8102E' },
  'NAMIBIA': { iso: 'na', name: 'Namibia', primary: '#002F6C', secondary: '#C8102E' },
  'UAE': { iso: 'ae', name: 'United Arab Emirates', primary: '#00732F', secondary: '#C8102E' },
  'UNITED ARAB EMIRATES': { iso: 'ae', name: 'United Arab Emirates', primary: '#00732F', secondary: '#C8102E' },
  'PNG': { iso: 'pg', name: 'Papua New Guinea', primary: '#CE1126', secondary: '#FCD116' },
  'PAPUA NEW GUINEA': { iso: 'pg', name: 'Papua New Guinea', primary: '#CE1126', secondary: '#FCD116' },
  'UGA': { iso: 'ug', name: 'Uganda', primary: '#000000', secondary: '#FCDC04' },
  'UGANDA': { iso: 'ug', name: 'Uganda', primary: '#000000', secondary: '#FCDC04' },
  'HK': { iso: 'hk', name: 'Hong Kong', primary: '#DE2910', secondary: '#FFFFFF' },
  'HKG': { iso: 'hk', name: 'Hong Kong', primary: '#DE2910', secondary: '#FFFFFF' },
  'HONG KONG': { iso: 'hk', name: 'Hong Kong', primary: '#DE2910', secondary: '#FFFFFF' },
  'KEN': { iso: 'ke', name: 'Kenya', primary: '#006600', secondary: '#BB0000' },
  'KENYA': { iso: 'ke', name: 'Kenya', primary: '#006600', secondary: '#BB0000' },
  'MAL': { iso: 'my', name: 'Malaysia', primary: '#010066', secondary: '#CC0001' },
  'MAS': { iso: 'my', name: 'Malaysia', primary: '#010066', secondary: '#CC0001' },
  'MALAYSIA': { iso: 'my', name: 'Malaysia', primary: '#010066', secondary: '#CC0001' },
  'QAT': { iso: 'qa', name: 'Qatar', primary: '#8D1B3D', secondary: '#FFFFFF' },
  'QATAR': { iso: 'qa', name: 'Qatar', primary: '#8D1B3D', secondary: '#FFFFFF' },
  'KUW': { iso: 'kw', name: 'Kuwait', primary: '#007A3D', secondary: '#CE1126' },
  'KUWAIT': { iso: 'kw', name: 'Kuwait', primary: '#007A3D', secondary: '#CE1126' },
  'SIN': { iso: 'sg', name: 'Singapore', primary: '#EF3340', secondary: '#FFFFFF' },
  'SGP': { iso: 'sg', name: 'Singapore', primary: '#EF3340', secondary: '#FFFFFF' },
  'SINGAPORE': { iso: 'sg', name: 'Singapore', primary: '#EF3340', secondary: '#FFFFFF' },
  'ITA': { iso: 'it', name: 'Italy', primary: '#009246', secondary: '#CE2B37' },
  'ITALY': { iso: 'it', name: 'Italy', primary: '#009246', secondary: '#CE2B37' },
  'JER': { iso: 'je', name: 'Jersey', primary: '#D40026', secondary: '#FFFFFF' },
  'JERSEY': { iso: 'je', name: 'Jersey', primary: '#D40026', secondary: '#FFFFFF' },
  'BER': { iso: 'bm', name: 'Bermuda', primary: '#CF142B', secondary: '#00247D' },
  'BERMUDA': { iso: 'bm', name: 'Bermuda', primary: '#CF142B', secondary: '#00247D' },
  'DEN': { iso: 'dk', name: 'Denmark', primary: '#C60C30', secondary: '#FFFFFF' },
  'DENMARK': { iso: 'dk', name: 'Denmark', primary: '#C60C30', secondary: '#FFFFFF' },
  'THA': { iso: 'th', name: 'Thailand', primary: '#A51931', secondary: '#2D2A4A' },
  'THAILAND': { iso: 'th', name: 'Thailand', primary: '#A51931', secondary: '#2D2A4A' },
  'JPN': { iso: 'jp', name: 'Japan', primary: '#BC002D', secondary: '#FFFFFF' },
  'JAPAN': { iso: 'jp', name: 'Japan', primary: '#BC002D', secondary: '#FFFFFF' },
  'TAN': { iso: 'tz', name: 'Tanzania', primary: '#1EB53A', secondary: '#00A3DD' },
  'TANZANIA': { iso: 'tz', name: 'Tanzania', primary: '#1EB53A', secondary: '#00A3DD' },
  'BHR': { iso: 'bh', name: 'Bahrain', primary: '#CE1126', secondary: '#FFFFFF' },
  'BAHRAIN': { iso: 'bh', name: 'Bahrain', primary: '#CE1126', secondary: '#FFFFFF' },
  'SAU': { iso: 'sa', name: 'Saudi Arabia', primary: '#006C35', secondary: '#FFFFFF' },
  'KSA': { iso: 'sa', name: 'Saudi Arabia', primary: '#006C35', secondary: '#FFFFFF' },
  'SAUDI ARABIA': { iso: 'sa', name: 'Saudi Arabia', primary: '#006C35', secondary: '#FFFFFF' }
};

// Franchise teams mapping with official team colors
export const FRANCHISE_TEAMS: Record<string, { name: string; primary: string; secondary: string }> = {
  // IPL
  'CSK': { name: 'Chennai Super Kings', primary: '#F9CD05', secondary: '#0081E9' },
  'RCB': { name: 'Royal Challengers Bengaluru', primary: '#EC1C24', secondary: '#2B2A29' },
  'MI': { name: 'Mumbai Indians', primary: '#004BA0', secondary: '#D1AB3E' },
  'KKR': { name: 'Kolkata Knight Riders', primary: '#3A225D', secondary: '#ECC542' },
  'DC': { name: 'Delhi Capitals', primary: '#004C93', secondary: '#DC2626' },
  'RR': { name: 'Rajasthan Royals', primary: '#EA1A85', secondary: '#254AA5' },
  'PK': { name: 'Punjab Kings', primary: '#DD1F2D', secondary: '#A7A9AC' },
  'PBKS': { name: 'Punjab Kings', primary: '#DD1F2D', secondary: '#A7A9AC' },
  'SRH': { name: 'Sunrisers Hyderabad', primary: '#F7A721', secondary: '#111827' },
  'GT': { name: 'Gujarat Titans', primary: '#1C2841', secondary: '#BE9B5E' },
  'LSG': { name: 'Lucknow Super Giants', primary: '#0057E2', secondary: '#F58220' },

  // PSL
  'LQ': { name: 'Lahore Qalandars', primary: '#00A651', secondary: '#EE1C25' },
  'KK': { name: 'Karachi Kings', primary: '#0047AB', secondary: '#EE1C25' },
  'IU': { name: 'Islamabad United', primary: '#D81B60', secondary: '#FF8F00' },
  'PZ': { name: 'Peshawar Zalmi', primary: '#FED100', secondary: '#002B49' },
  'MS': { name: 'Multan Sultans', primary: '#005934', secondary: '#0047AB' },
  'QG': { name: 'Quetta Gladiators', primary: '#3B1E54', secondary: '#ECC542' },

  // BBL
  'SIX': { name: 'Sydney Sixers', primary: '#E3007F', secondary: '#111827' },
  'SCO': { name: 'Perth Scorchers', primary: '#F15A24', secondary: '#111827' },
  'HEA': { name: 'Brisbane Heat', primary: '#00B2A9', secondary: '#111827' },
  'STA': { name: 'Melbourne Stars', primary: '#00A850', secondary: '#111827' },
  'REN': { name: 'Melbourne Renegades', primary: '#ED1B24', secondary: '#111827' },
  'STR': { name: 'Adelaide Strikers', primary: '#0072CE', secondary: '#111827' },
  'HUR': { name: 'Hobart Hurricanes', primary: '#602D89', secondary: '#111827' },
  'THU': { name: 'Sydney Thunder', primary: '#A5C43C', secondary: '#111827' }
};

/**
 * Normalizes a raw team string into a clean lookup key (strips W, Women, U19, A suffixes)
 */
export function normalizeTeamKey(team: string): string {
  if (!team) return 'CRX';
  return team
    .toUpperCase()
    .replace(/[-_/](W|WOMEN|M|MEN|U19|U-19|A|XI)$/i, '')
    .replace(/\s+(WOMEN|MEN|U19|U-19|A|XI)$/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findNationalTeamEntry(
  teamCodeOrName?: string,
  secondaryName?: string
): { iso: string; name: string; primary: string; secondary: string } | null {
  const candidates = [teamCodeOrName, secondaryName]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => normalizeTeamKey(v));

  // If secondary name explicitly identifies a franchise (e.g. Perth Scorchers), don't hijack SCO as Scotland
  const secondaryUpper = (secondaryName || '').toUpperCase().trim();
  const isKnownFranchise = Object.values(FRANCHISE_TEAMS).some(
    (f) => f.name.toUpperCase() === secondaryUpper
  );
  if (isKnownFranchise) {
    return null;
  }

  for (const key of candidates) {
    if (NATIONAL_TEAM_MAP[key]) {
      return NATIONAL_TEAM_MAP[key];
    }
  }

  for (const key of candidates) {
    for (const [mapKey, data] of Object.entries(NATIONAL_TEAM_MAP)) {
      if (mapKey.length >= 4 && (key === mapKey || key.includes(mapKey))) {
        return data;
      }
    }
  }

  return null;
}

export function findFranchiseTeamEntry(
  teamCodeOrName?: string,
  secondaryName?: string
): { name: string; primary: string; secondary: string } | null {
  const rawList = [teamCodeOrName, secondaryName]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.toUpperCase().trim());

  for (const raw of rawList) {
    if (FRANCHISE_TEAMS[raw]) return FRANCHISE_TEAMS[raw];
    for (const entry of Object.values(FRANCHISE_TEAMS)) {
      if (raw === entry.name.toUpperCase() || raw.includes(entry.name.toUpperCase())) {
        return entry;
      }
    }
  }
  return null;
}

/**
 * Returns a robust, responsive flag or crest image URL for any team
 */
export function getTeamFlagUrl(teamCodeOrName: string, secondaryName?: string): string {
  const raw = (teamCodeOrName || '').trim();
  const sec = (secondaryName || '').trim();

  if (!raw && !sec) {
    return '/api/team/flag/CRX';
  }

  if (raw.startsWith('/api/team/flag/') || raw.includes('/api/team/flag/')) {
    return raw;
  }

  const combinedUpper = `${raw} ${sec}`.toUpperCase();
  if (
    raw.toUpperCase() === 'WI' ||
    normalizeTeamKey(raw) === 'WI' ||
    combinedUpper.includes('WEST INDIES')
  ) {
    return '/api/team/flag/WI';
  }

  const nationalMatch = findNationalTeamEntry(raw, sec);
  if (nationalMatch) {
    return `https://flagcdn.com/w320/${nationalMatch.iso}.png`;
  }

  const cleanCode =
    normalizeTeamKey(raw || sec)
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'CRX';
  return `/api/team/flag/${encodeURIComponent(cleanCode)}`;
}

/**
 * Fallback Flag CDN URL for direct browser fallback
 */
export function getDirectFlagFallback(teamNameOrCode: string, secondaryName?: string): string {
  const national = findNationalTeamEntry(teamNameOrCode, secondaryName);
  if (national) {
    return `https://flagcdn.com/w320/${national.iso}.png`;
  }
  const clean = normalizeTeamKey(teamNameOrCode || secondaryName || 'CRX')
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4);
  return `/api/team/flag/${encodeURIComponent(clean || 'CRX')}`;
}

/**
 * Generates an inline SVG data URL for a team flag banner or crest with official colors
 */
export function getTeamBadgeSvg(
  teamNameOrCode: string,
  primaryColor?: string,
  secondaryColor?: string,
  teamNameHint?: string
): string {
  const code = (teamNameOrCode || 'CRX').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'CRX';
  const franchise = findFranchiseTeamEntry(teamNameOrCode, teamNameHint);
  const national = findNationalTeamEntry(teamNameOrCode, teamNameHint);
  const pColor = primaryColor || franchise?.primary || national?.primary || '#1e3a8a';
  const sColor = secondaryColor || franchise?.secondary || national?.secondary || '#0ea5e9';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 104" width="160" height="104">
    <defs>
      <linearGradient id="g_${code}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${pColor}"/>
        <stop offset="100%" stop-color="${sColor}"/>
      </linearGradient>
    </defs>
    <rect width="160" height="104" fill="url(#g_${code})"/>
    <polygon points="0,78 160,22 160,46 0,102" fill="#ffffff" fill-opacity="0.18"/>
    <polygon points="0,0 74,0 0,58" fill="#000000" fill-opacity="0.16"/>
    <rect x="4" y="4" width="152" height="96" rx="6" fill="none" stroke="#ffffff" stroke-width="2" stroke-opacity="0.35"/>
    <circle cx="80" cy="52" r="30" fill="#020617" fill-opacity="0.48" stroke="#ffffff" stroke-width="2.2" stroke-opacity="0.7"/>
    <text x="80" y="61" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, sans-serif" font-weight="900" font-size="${code.length > 3 ? '22' : '26'}" letter-spacing="1.2">${code}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
