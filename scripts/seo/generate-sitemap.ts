import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = 'https://www.w3era.com';
const rootDir = process.cwd();
const manifestPath = path.join(rootDir, 'src', 'generated', 'route-manifest.json');

if (!fs.existsSync(manifestPath)) {
  console.error('[seo:generate] Missing src/generated/route-manifest.json');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
  generatedAt?: string;
  allRoutes?: string[];
};

const lastmod = (manifest.generatedAt || new Date().toISOString()).split('T')[0];
const excluded = new Set(['/v2', '/v2/', '/thank-you', '/thank-you/']);

const urls = (manifest.allRoutes || [])
  .filter((r) => !excluded.has(r) && !r.includes('/newsletter/unsubscribe/'))
  .map((r) => {
    const normalized = r === '/' ? '/' : `/${r.replace(/^\/+|\/+$/g, '')}/`;
    return `  <url><loc>${SITE_URL}${normalized}</loc><lastmod>${lastmod}</lastmod></url>`;
  });

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(path.join(rootDir, 'public', 'sitemap-generated.xml'), xml, 'utf8');
console.log(`[seo:generate] Wrote public/sitemap-generated.xml (${urls.length} URLs)`);
