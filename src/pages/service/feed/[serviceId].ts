import type { APIRoute } from 'astro';
import { readRouteManifest } from '../../../lib/static-data';

export function getStaticPaths() {
  return [{ params: { serviceId: 'seo' } }];
}

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const manifest = readRouteManifest();
  const itemsXml = (manifest.serviceSlugs || [])
    .slice(0, 25)
    .map((slug) => {
      const link = `https://www.w3era.com/${slug}/`;
      return `    <item>
      <title>${escapeXml(slug.replace(/[-/]/g, ' '))}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>W3era Services</title>
    <link>https://www.w3era.com/seo/services/</link>
    <description>W3era Search Marketing, SEO, SEM &amp; Web Development Services</description>
    <language>en</language>
    <atom:link href="https://www.w3era.com/service/feed/seo/" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
