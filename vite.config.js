import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { pages, siteUrl } from './src/pages.js';

const escape = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const url = page => `${siteUrl}/${page.slug}/`;
const sitemap = () => `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[siteUrl + '/', ...pages.map(url)].map(location => `<url><loc>${escape(location)}</loc></url>`).join('')}</urlset>`;
const robots = `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`;

function renderPage(page, styles) {
  const template = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
  const head = template.match(/<head>([\s\S]*?)<\/head>/)[1]
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
    .replace(/<link rel="canonical"[^>]*>/g, '')
    .replace(/<meta property="og:[^>]*>/g, '');
  const schema = {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'HealthAndBeautyBusiness', '@id': `${siteUrl}/#business`, name: 'TimeHolistics', url: siteUrl, telephone: '+447767780917', email: 'enquiries@timeholistics.co.uk', address: { '@type': 'PostalAddress', streetAddress: 'Breezy Acre', addressRegion: 'Norfolk', postalCode: 'NR10 4ED', addressCountry: 'GB' } },
      { '@type': 'Service', name: page.name, description: page.description, url: url(page), image: `${siteUrl}/media/photo-${page.image}.webp`, provider: { '@id': `${siteUrl}/#business` }, areaServed: 'Norfolk' },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${siteUrl}/` }, { '@type': 'ListItem', position: 2, name: page.name, item: url(page) }] }
    ]
  };
  return `<!doctype html><html lang="en-GB"><head>${head}
<title>${escape(page.title)}</title><meta name="description" content="${escape(page.description)}"/>
<link rel="canonical" href="${url(page)}"/><meta property="og:type" content="website"/><meta property="og:title" content="${escape(page.title)}"/><meta property="og:description" content="${escape(page.description)}"/><meta property="og:url" content="${url(page)}"/><meta property="og:image" content="${siteUrl}/media/photo-${page.image}.webp"/>
${styles.map(style => `<link rel="stylesheet" href="${style}"/>`).join('')}
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script></head>
<body class="detail-page"><a class="skip-link" href="#main">Skip to content</a>
<div class="announcement">A little time for you. At Breezy Acre, Norfolk.</div>
<header class="header"><div class="nav-wrap"><a class="brand brand-primary" href="/" aria-label="TimeHolistics home"><img src="/logo-primary.webp" alt="Time Holistics Wellness — Breezy Acre"/></a><nav aria-label="Main navigation"><a href="/">Home</a><a href="/#treatments">Treatments</a><a href="/sauna/" ${page.slug === 'sauna' ? 'aria-current="page"' : ''}>Sauna</a><a href="/#gallery">Photos & reels</a><a href="/#contact">Contact</a></nav><a class="button nav-book" href="https://bookting.co.uk/book/timeholistics" target="_blank" rel="noopener noreferrer">Book your time ↗</a></div></header>
<main id="main"><div class="page-breadcrumb"><a href="/">Home</a><span aria-hidden="true"> / </span><span>${escape(page.name)}</span></div>
<section class="hero detail-hero"><div class="hero-copy"><div class="eyebrow">${escape(page.category)} · NORFOLK</div><h1>${escape(page.name)}</h1><p>${escape(page.intro)}</p><div class="hero-actions"><a class="button" href="https://bookting.co.uk/book/timeholistics" target="_blank" rel="noopener noreferrer">Book your time ↗</a><a class="text-link" href="/#contact">Ask us a question →</a></div></div><div class="hero-image"><img src="/media/photo-${page.image}.webp" alt="${escape(page.imageAlt)}" fetchpriority="high"/></div></section>
<section class="section detail-overview"><div><div class="eyebrow">${escape(page.name)} AT TIMEHOLISTICS</div><h2>${escape(page.heading)}</h2><p>${escape(page.body)}</p></div><div class="detail-expect"><h2>What to expect</h2><ul>${page.details.map(detail => `<li>${escape(detail)}</li>`).join('')}</ul><p>Find us at Breezy Acre, Norfolk, NR10 4ED.</p><a class="text-link" href="tel:07767780917">Call 07767 780917 →</a></div></section>
<section class="section detail-faq"><div class="eyebrow">BEFORE YOUR VISIT</div><h2>A few things to know.</h2>${page.faq.map(([question, answer]) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('')}<p class="detail-booking-note">For current prices, treatment lengths and availability, check our booking page or get in touch.</p></section>
<section class="section detail-related"><div class="section-heading"><div><div class="eyebrow">EXPLORE A LITTLE MORE</div><h2>More time for you.</h2></div></div><div class="detail-related-grid">${pages.filter(item => item.slug !== page.slug).map(item => `<a href="/${item.slug}/"><span>${escape(item.name)}</span><span aria-hidden="true">↗</span></a>`).join('')}</div></section>
</main><footer><div class="footer-top"><a class="brand" href="/"><img src="/logo-badge.png" alt="TimeHolistics home"/></a><p>Breezy Acre, Norfolk, NR10 4ED<br/><a href="mailto:enquiries@timeholistics.co.uk">enquiries@timeholistics.co.uk</a></p><a class="button" href="/#contact">Get in touch ↗</a></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} TimeHolistics.</span><a href="/">Back to home</a></div></footer></body></html>`;
}

export default defineConfig({
  plugins: [{
    name: 'timeholistics-static-pages',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = new URL(request.url, 'http://localhost').pathname;
        const page = pages.find(item => pathname === `/${item.slug}/` || pathname === `/${item.slug}` || pathname === `/${item.slug}/index.html`);
        if (page) {
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(renderPage(page, ['/src/styles.css?direct']));
        } else if (pathname === '/sitemap.xml' || pathname === '/robots.txt') {
          response.setHeader('Content-Type', pathname.endsWith('.xml') ? 'application/xml' : 'text/plain');
          response.end(pathname.endsWith('.xml') ? sitemap() : robots);
        } else next();
      });
    },
    generateBundle(options, bundle) {
      const styles = Object.values(bundle).filter(asset => asset.fileName.endsWith('.css')).map(asset => `/${asset.fileName}`);
      for (const page of pages) this.emitFile({ type: 'asset', fileName: `${page.slug}/index.html`, source: renderPage(page, styles) });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap() });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots });
    }
  }]
});
