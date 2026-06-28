/**
 * Regenerates frontend/public/sitemap.xml from live data: static pages plus
 * every active service and published blog post. Run this after content
 * changes, or on a deploy hook / cron job.
 *
 * Usage: node scripts/generate-sitemap.js
 * Requires the backend's .env to be loadable (run from backend/ or set
 * MONGO_URI in the environment before running).
 */
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', 'backend', '.env') });

const Service = require(path.join(__dirname, '..', 'backend', 'src', 'models', 'Service'));
const BlogPost = require(path.join(__dirname, '..', 'backend', 'src', 'models', 'BlogPost'));

const SITE_URL = process.env.SITE_URL || 'https://www.brightsmiledental.example';

const STATIC_PAGES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/about.html', changefreq: 'monthly', priority: '0.8' },
  { path: '/services.html', changefreq: 'weekly', priority: '0.9' },
  { path: '/gallery.html', changefreq: 'weekly', priority: '0.7' },
  { path: '/testimonials.html', changefreq: 'weekly', priority: '0.6' },
  { path: '/blog.html', changefreq: 'daily', priority: '0.7' },
  { path: '/faq.html', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact.html', changefreq: 'monthly', priority: '0.7' },
];

const urlTag = ({ loc, changefreq, priority }) =>
  `  <url><loc>${loc}</loc><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/dental_clinic');

  const services = await Service.find({ isActive: true }).select('slug');
  const posts = await BlogPost.find({ status: 'published' }).select('slug');

  const urls = [
    ...STATIC_PAGES.map((p) => urlTag({ loc: `${SITE_URL}${p.path}`, ...p })),
    ...services.map((s) =>
      urlTag({ loc: `${SITE_URL}/service-detail.html?slug=${s.slug}`, changefreq: 'monthly', priority: '0.8' })
    ),
    ...posts.map((p) =>
      urlTag({ loc: `${SITE_URL}/blog-post.html?slug=${p.slug}`, changefreq: 'monthly', priority: '0.6' })
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;

  const outPath = path.join(__dirname, '..', 'frontend', 'public', 'sitemap.xml');
  fs.writeFileSync(outPath, xml, 'utf8');
  console.log(`Sitemap written to ${outPath} with ${urls.length} URLs.`);

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error('Sitemap generation failed:', err.message);
  process.exit(1);
});
