import { lyricsByTitle, lyricsPath } from '../data/musicLyrics';
import { getSortedReleases } from '../utils/musicCatalogue';
import { works } from '../data/works';
import { posts } from '../data/posts';
import { site } from '../data/content';

const staticPages = ['/', '/music/', '/music/lyrics/', '/archive/', '/support/', '/about/', '/about/history/', '/business/', '/catalogue-review/', '/works/', '/downloads/', '/garden/', '/blog/', '/links/', '/contact/'];
const lastmod = new Date().toISOString().slice(0, 10);

const toAbsoluteUrl = (path: string) => new URL(path.replace(/^\/+/, ''), site.url).toString();
const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export async function GET() {
  const releasePages = getSortedReleases().map((release) => `/music/${release.slug}/`);
  const workPages = works.map((work) => `/works/${work.slug}/`);
  const postPages = posts.map((post) => `/blog/${post.slug}/`);
  const lyricPages = lyricsByTitle.filter((entry) => entry.lines?.length || entry.excerpt?.length).map((entry) => lyricsPath(entry.id));
  const urls = [...new Set([...staticPages, ...releasePages, ...lyricPages, ...workPages, ...postPages])];

  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (url) => `  <url>\n    <loc>${escapeXml(toAbsoluteUrl(url))}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8'
    }
  });
}
