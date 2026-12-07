import type { APIRoute } from 'astro';
import { getNewsListing } from '../../features/content/data-access/content-readers';

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const { newsData, newsPage1 } = getNewsListing();
  const items: any[] = newsPage1?.results?.news ?? newsData?.recent_news ?? [];
  const itemsXml = items
    .slice(0, 20)
    .map((item: any) => {
      const cat = item.category?.category_slug || item.category || 'seo';
      const link = `https://www.w3era.com/news/${cat}/${item.slug_link}/`;
      return `    <item>
      <title>${escapeXml(item.title || '')}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <description><![CDATA[${item.meta_description || item.summary || item.title || ''}]]></description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(newsData?.news_meta_title || 'W3era News')}</title>
    <link>https://www.w3era.com/news/</link>
    <description>${escapeXml(newsData?.news_meta_description || 'Latest Digital Marketing & SEO News')}</description>
    <language>en</language>
    <atom:link href="https://www.w3era.com/news/feed/" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
