import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const endpointDir = path.join(process.cwd(), '.cache', 'api-responses', 'endpoints');
const metaDir = path.join(process.cwd(), '.cache', 'api-responses', 'meta');

function cacheName(key: string): string {
  const hash = crypto.createHash('sha1').update(key).digest('hex').slice(0, 16);
  const safe = key.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 48);
  return `${safe || 'root'}__${hash}.json`;
}

export function sanitizeInternalHttpUrls<T>(value: T): T {
  if (typeof value === 'string') {
    return value.replace(/http:\/\/(www\.)?w3era\.com/gi, 'https://www.w3era.com') as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeInternalHttpUrls(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = sanitizeInternalHttpUrls(v);
    }
    return out as T;
  }
  return value;
}

export function stripHtml(html: string | null | undefined): string {
  if (!html) return '';
  return String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function readJsonFile<T>(filePath: string): T {
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
    return sanitizeInternalHttpUrls(parsed);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to read static JSON file "${filePath}": ${detail}`, { cause: error });
  }
}

export function readEndpoint<T = Record<string, any>>(key: string): T | null {
  const normalized = key.replace(/^\/+|\/+$/g, '');
  for (const candidate of [normalized, `${normalized}/`]) {
    const file = path.join(endpointDir, cacheName(candidate));
    if (fs.existsSync(file)) return readJsonFile<T>(file);
  }
  return null;
}

export function readMeta(key: string): Record<string, any> | null {
  const normalized = key.replace(/^\/+|\/+$/g, '') || '/';
  const metaKey = normalized === '/' ? '/' : normalized;
  const file = path.join(metaDir, cacheName(metaKey));
  return fs.existsSync(file) ? readJsonFile<Record<string, any>>(file) : null;
}

export interface RouteManifest {
  generatedAt: string;
  totalUrls: number;
  serviceSlugs: string[];
  blogParams: string[][];
  blogPageNumbers: string[];
  authorSlugs: string[];
  newsParams: string[][];
  caseStudySlugs: string[];
  toolSlugs: string[];
  industryIds: string[];
  portfolioIds: string[];
  allRoutes: string[];
}

export function readRouteManifest(): RouteManifest {
  const file = path.join(process.cwd(), 'src', 'generated', 'route-manifest.json');
  const manifest = readJsonFile<RouteManifest>(file);
  if (!Array.isArray(manifest.allRoutes) || manifest.allRoutes.length === 0) {
    throw new Error(`Static route manifest "${file}" must contain a non-empty allRoutes array.`);
  }
  return manifest;
}

export function findEndpointPrefix<T = Record<string, any>>(prefix: string): T | null {
  if (!fs.existsSync(endpointDir)) return null;
  const file = fs.readdirSync(endpointDir).find((name) => name.startsWith(prefix));
  return file ? readJsonFile<T>(path.join(endpointDir, file)) : null;
}
