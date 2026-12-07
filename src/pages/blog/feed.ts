import type { APIRoute } from 'astro';
import { getBlogFeedData } from '../../features/blog/data-access/blog-readers';

function escapeXml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const GET: APIRoute = () => {
  const feed = getBlogFeedData();
  const itemsXml = feed.items
    .map((item) => {
      const link = `https://www.w3era.com/blog/${item.category?.category_slug}/${item.slug_link}/`;
      return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="true">${escapeXml(link)}</guid>
      <pubDate>${item.blog_date ? new Date(item.blog_date).toUTCString() : new Date().toUTCString()}</pubDate>
      <description><![CDATA[${item.summary || item.title}]]></description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(feed.title)}</title>
    <link>https://www.w3era.com/blog/</link>
    <description>${escapeXml(feed.description)}</description>
    <language>en</language>
    <atom:link href="https://www.w3era.com/blog/feed/" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
