#!/usr/bin/env npx tsx

import { writeFileSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'https://deepcolor.app';

const staticRoutes = [
  '',
  '/about',
  '/privacy',
  '/terms',
  '/app/',
  '/app/male/',
  '/app/female/',
];

const skinTones = [
  'ivory', 'sand', 'honey', 'caramel', 'espresso',
  'cool', 'warm', 'neutral', 'olive',
];

const occasions = [
  'college-fit',
  'placement-interview',
  'date-night',
  'shaadi-festive',
  'party-night-out',
  'navratri',
  'diwali',
  'holi',
  'eid',
  'karwa-chauth',
  'pongal',
  'onam',
];

function generateSitemap(): string {
  const urls: string[] = [];

  // Static routes
  for (const route of staticRoutes) {
    urls.push(`  <url>
    <loc>${BASE_URL}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === '' ? '1.0' : '0.8'}</priority>
  </url>`);
  }

  // Skin tone palette pages
  for (const tone of skinTones) {
    urls.push(`  <url>
    <loc>${BASE_URL}/colors-for-skin-tone/${tone}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  // Occasion outfit pages
  for (const occasion of occasions) {
    urls.push(`  <url>
    <loc>${BASE_URL}/outfits/${occasion}</loc>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;
}

function generateRobotsTxt(): string {
  return `# DeepColor - AI Fashion Stylist & Wardrobe Color Matching
# https://deepcolor.app

User-agent: *
Allow: /

# Sitemaps
Sitemap: ${BASE_URL}/sitemap.xml

# Crawl-delay for respectful crawling
Crawl-delay: 10

# Disallow private/admin routes
Disallow: /admin/
Disallow: /api/
Disallow: /_next/
Disallow: /static/
`;
}

function main() {
  const outputDir = join(process.cwd(), 'public');

  const sitemap = generateSitemap();
  writeFileSync(join(outputDir, 'sitemap.xml'), sitemap);
  console.log('✅ Generated sitemap.xml');

  const robots = generateRobotsTxt();
  writeFileSync(join(outputDir, 'robots.txt'), robots);
  console.log('✅ Generated robots.txt');

  console.log('\n📋 SEO Files Generated:');
  console.log(`   - ${outputDir}/sitemap.xml`);
  console.log(`   - ${outputDir}/robots.txt`);
}

main();