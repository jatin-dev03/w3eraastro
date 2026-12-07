import fs from 'node:fs';
import path from 'node:path';
import { readJsonFile } from '../../../lib/static-data';

const BLOG_CONTENT_ROOT = path.join(process.cwd(), 'src', 'features', 'blog', 'content');

export interface BlogIndexItem {
  id: number;
  page: string;
  slug_link: string;
  title: string;
  blog_date: string;
  image: string;
  image_alt: string;
  summary: string;
  is_favourite: boolean;
  category: {
    id: number | null;
    name: string;
    category_slug: string;
  };
  blog_author: {
    id?: number;
    name?: string;
    slug?: string;
    designation?: string;
    description?: string;
    image?: string;
  } | null;
  reading_time: string;
}

export interface BlogIndexFile {
  generatedAt: string;
  total: number;
  perPage: number;
  articles: BlogIndexItem[];
}

export interface BlogCategoryRecord {
  id: number | null;
  name: string;
  category_slug: string;
  description: string;
  count: number;
  seo_meta: Record<string, any>;
}

export interface BlogGlobalsFile {
  blog_meta_title: string;
  blog_meta_description: string;
  favourite_blogs: any[];
  youtube_video: any[];
  recent_news: any[];
  blog_root_meta: Record<string, any>;
}

export interface BlogAuthorRecord {
  id?: number;
  name: string;
  slug: string;
  designation?: string;
  description?: string;
  image?: string;
  profile_image?: string;
  image_alt?: string;
  about_section?: string;
  blogs: any[];
  seo_meta?: Record<string, any> | null;
  [key: string]: any;
}

export interface BlogHeading {
  id: string;
  text: string;
  tag: 'H2' | 'H3';
}

let cachedIndex: BlogIndexFile | null = null;
let cachedCategories: BlogCategoryRecord[] | null = null;
let cachedGlobals: BlogGlobalsFile | null = null;
let cachedAuthors: BlogAuthorRecord[] | null = null;

function getIndex(): BlogIndexFile {
  if (!cachedIndex) {
    cachedIndex = readJsonFile<BlogIndexFile>(path.join(BLOG_CONTENT_ROOT, 'index.json')) ?? {
      generatedAt: '',
      total: 0,
      perPage: 6,
      articles: [],
    };
  }
  return cachedIndex;
}

export function getBlogCategories(): BlogCategoryRecord[] {
  if (!cachedCategories) {
    cachedCategories = readJsonFile<BlogCategoryRecord[]>(path.join(BLOG_CONTENT_ROOT, 'categories.json')) ?? [];
  }
  return cachedCategories;
}

export function getBlogGlobals(): BlogGlobalsFile {
  if (!cachedGlobals) {
    cachedGlobals = readJsonFile<BlogGlobalsFile>(path.join(BLOG_CONTENT_ROOT, 'blog-globals.json')) ?? {
      blog_meta_title: 'W3era Blog',
      blog_meta_description: '',
      favourite_blogs: [],
      youtube_video: [],
      recent_news: [],
      blog_root_meta: {},
    };
  }
  return cachedGlobals;
}

export function getBlogAuthors(): BlogAuthorRecord[] {
  if (!cachedAuthors) {
    cachedAuthors = readJsonFile<BlogAuthorRecord[]>(path.join(BLOG_CONTENT_ROOT, 'authors.json')) ?? [];
  }
  return cachedAuthors;
}

export function getAuthorDetails(slug: string): BlogAuthorRecord | null {
  const authors = getBlogAuthors();
  const matched = authors.find((a) => a.slug === slug);
  if (!matched) return null;
  if (!Array.isArray(matched.blogs) || matched.blogs.length === 0) {
    const localBlogs = getIndex().articles.filter((b) => b.blog_author?.slug === slug);
    return { ...matched, blogs: localBlogs };
  }
  return matched;
}

export function getBlogTotalPages(): number {
  const index = getIndex();
  const perPage = Math.max(1, index.perPage || 6);
  return Math.max(1, Math.ceil(index.total / perPage));
}

export function getBlogListing(page = 1) {
  const index = getIndex();
  const categories = getBlogCategories();
  const globals = getBlogGlobals();
  const perPage = Math.max(1, index.perPage || 6);
  const safePage = Math.max(1, page);
  const start = (safePage - 1) * perPage;

  return {
    count: index.total,
    totalPages: getBlogTotalPages(),
    currentPage: safePage,
    blogs: index.articles.slice(start, start + perPage),
    categories,
    recentBlogs: index.articles.slice(0, 6),
    favouriteBlogs: globals.favourite_blogs ?? [],
    recentNews: globals.recent_news ?? [],
    youtubeVideo: globals.youtube_video ?? [],
    meta: globals.blog_root_meta ?? {},
  };
}

export function getBlogCategoryBySlug(categorySlug: string, page = 1) {
  const categories = getBlogCategories();
  const cat = categories.find((c) => c.category_slug === categorySlug);
  if (!cat) return null;

  const index = getIndex();
  const matching = index.articles.filter((a) => a.category.category_slug === categorySlug);
  const perPage = Math.max(1, index.perPage || 6);
  const start = (Math.max(1, page) - 1) * perPage;

  return {
    count: matching.length,
    category: cat,
    categories,
    blogs: matching.slice(start, start + perPage),
    recentBlogs: index.articles.slice(0, 6),
  };
}

export function getRelatedArticles(categorySlug: string, currentSlug: string, limit = 4): BlogIndexItem[] {
  const { articles } = getIndex();
  const sameCategory = articles.filter(
    (a) => a.category.category_slug === categorySlug && a.slug_link !== currentSlug,
  );
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const fallback = articles.filter(
    (a) => a.category.category_slug !== categorySlug && a.slug_link !== currentSlug,
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}

export function getBlogBySlug(categorySlug: string, postSlug: string): Record<string, any> | null {
  const safeCat = categorySlug.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeSlug = postSlug.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!safeCat || !safeSlug) return null;
  const articlePath = path.join(BLOG_CONTENT_ROOT, 'articles', safeCat, `${safeSlug}.json`);
  if (!fs.existsSync(articlePath)) return null;
  const article = readJsonFile<Record<string, any>>(articlePath);
  if (!article) return null;
  if (!Array.isArray(article.tag_blogs) || article.tag_blogs.length === 0) {
    return {
      ...article,
      tag_blogs: getRelatedArticles(safeCat, safeSlug, 4),
    };
  }
  return article;
}

export function getBlogFeedData() {
  const globals = getBlogGlobals();
  const index = getIndex();
  return {
    title: globals.blog_meta_title || 'W3era Blog',
    description: globals.blog_meta_description || 'W3era SEO & Digital Marketing Blog',
    items: index.articles.slice(0, 20),
  };
}

export function transformBlogBodyHtml(body: string | null | undefined): {
  html: string;
  headings: BlogHeading[];
} {
  if (!body) return { html: '', headings: [] };
  const headings: BlogHeading[] = [];
  const counts = new Map<string, number>();

  const html = body.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi, (match, level, rawAttrs, innerHtml) => {
    const text = innerHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (!text) return match;
    const base =
      text
        .toLowerCase()
        .replace(/['’]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'section';
    const seen = counts.get(base) ?? 0;
    counts.set(base, seen + 1);
    const id = seen === 0 ? base : `${base}-${seen + 1}`;
    headings.push({ id, text, tag: `H${level}` as 'H2' | 'H3' });
    const cleanedAttrs = rawAttrs.replace(/\sid=(['"]).*?\1/i, '');
    return `<h${level}${cleanedAttrs} id="${id}">${innerHtml}</h${level}>`;
  });

  return { html, headings };
}
