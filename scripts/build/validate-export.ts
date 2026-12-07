import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'generated', 'route-manifest.json'), 'utf8'));

const missing: string[] = [];
const empty: string[] = [];
const fallback: string[] = [];
const missingTitle: string[] = [];
const missingH1: string[] = [];

for (const route of manifest.allRoutes as string[]) {
  const clean = route.replace(/^\/+|\/+$/g, '');
  const file = path.join(dist, clean || '.', 'index.html');
  if (!fs.existsSync(file)) {
    missing.push(route);
    continue;
  }
  const html = fs.readFileSync(file, 'utf8');
  if (!html.trim()) empty.push(route);
  if (html.includes('404 - Page Not Found') && route !== '/404/') fallback.push(route);
  if (!/<title>[^<]+<\/title>/i.test(html)) missingTitle.push(route);
  if (!/<h1[^>]*>[\s\S]*?<\/h1>/i.test(html)) missingH1.push(route);
}

const output = {
  expected: manifest.allRoutes.length,
  generatedHtml: fs.readdirSync(dist, { recursive: true }).filter((file) => String(file).endsWith('index.html')).length,
  missing,
  empty,
  fallback,
  missingTitleCount: missingTitle.length,
  missingH1Count: missingH1.length,
};

console.log(JSON.stringify(output, null, 2));
if (missing.length || empty.length || fallback.length || missingTitle.length || missingH1.length) {
  if (missingTitle.length) console.error('Missing title sample:', missingTitle.slice(0, 5));
  if (missingH1.length) console.error('Missing H1 sample:', missingH1.slice(0, 5));
  process.exit(1);
}
