import { readEndpoint, readMeta, findEndpointPrefix } from '../../../lib/static-data';

export function getNewsListing() {
  const newsData = readEndpoint<Record<string, any>>('news-data/') ?? {};
  const newsPage1 = readEndpoint<Record<string, any>>('news/?page=1') ?? {};
  const latestNews = readEndpoint<Record<string, any>>('latest-news/') ?? {};
  return {
    newsData,
    newsPage1,
    latestNews,
    meta: readMeta('news'),
  };
}

export function getNewsBySlug(category: string, slug: string) {
  const raw =
    readEndpoint<Record<string, any>>(`news-details/${category}/${slug}/`) ??
    findEndpointPrefix<Record<string, any>>(`news-details_${category}_${slug.slice(0, 12)}`);
  const meta = readMeta(`news/${category}/${slug}`);
  return raw ? { data: raw.data ?? raw, meta } : null;
}

export function getCaseStudyListing() {
  return {
    data: readEndpoint<Record<string, any>>('case-study/'),
    meta: readMeta('case-studies'),
  };
}

export function getCaseStudyBySlug(slug: string) {
  const clean = slug.replace(/^\/+|\/+$/g, '');
  const raw =
    readEndpoint<Record<string, any>>(`case-study/${clean}/`) ??
    readEndpoint<Record<string, any>>(`case-study-details/${clean}/`);
  const list = readEndpoint<Record<string, any>>('case-study/');
  const cards = list?.case_study?.[0]?.card ?? list?.results ?? list?.data ?? [];
  const matched = Array.isArray(cards)
    ? cards.find((c: any) => String(c.slug || c.slug_link || '').replace(/^\/+|\/+$/g, '') === clean)
    : null;
  return {
    data: raw?.data ?? raw ?? matched,
    meta: readMeta(`case-studies/${clean}`),
  };
}

export function getPortfolioItems() {
  return {
    data: readEndpoint<Record<string, any>>('portfolio/'),
    meta: readMeta('portfolio'),
  };
}

export function getSeoTools() {
  return {
    data: readEndpoint<Record<string, any>>('tools/'),
    meta: readMeta('seo-tools'),
  };
}

export function getSeoToolById(id: string) {
  const clean = id.replace(/^\/+|\/+$/g, '');
  const tools = readEndpoint<any>('tools/');
  const list = Array.isArray(tools) ? tools : tools?.tools ?? tools?.results ?? tools?.data ?? [];
  const matched = Array.isArray(list)
    ? list.find((t: any) => String(t.slug || t.slug_link || t.id || '') === clean)
    : null;
  return {
    tool: matched,
    meta: readMeta(`seo-tools/${clean}`),
  };
}
