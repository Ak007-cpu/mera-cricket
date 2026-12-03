export interface PageSeoMeta {
  title: string;
  description: string;
  canonicalPath?: string;
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyPageSeoMeta(meta: PageSeoMeta) {
  if (typeof document === 'undefined') return;
  const cleanTitle = meta.title.trim();
  const cleanDescription = meta.description.trim().slice(0, 165);

  if (cleanTitle) {
    document.title = cleanTitle;
    upsertMetaTag('property', 'og:title', cleanTitle);
    upsertMetaTag('name', 'twitter:title', cleanTitle);
  }

  if (cleanDescription) {
    upsertMetaTag('name', 'description', cleanDescription);
    upsertMetaTag('property', 'og:description', cleanDescription);
    upsertMetaTag('name', 'twitter:description', cleanDescription);
  }

  if (typeof window !== 'undefined') {
    const canonicalUrl = meta.canonicalPath
      ? `${window.location.origin}${meta.canonicalPath}`
      : window.location.origin + window.location.pathname + window.location.search;
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertCanonicalLink(canonicalUrl);
  }
}
