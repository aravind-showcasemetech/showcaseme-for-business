// A shop's public website: /b/<slug>. Rendered on the server for every visit, so changes made on
// a call show at once. "?lang=ta" (any of 23 languages) switches the labels; "?preview=1" is not counted.

import { notFound } from 'next/navigation';
import ShopSite from '@/components/ShopSite';
import TrackTaps from '@/components/TrackTaps';
import { shopForPage } from '@/lib/server/api.js';
import { categoryLabel } from '@/lib/call/script.js';
import SiteLanguageMenu from '@/components/SiteLanguageMenu';
import { isSiteLanguage, textDir } from '@/lib/call/languages.js';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const shop = await shopForPage(slug, { countVisit: false });
  if (!shop) return { title: 'Shop not found' };
  const title = `${shop.name} | ${categoryLabel(shop.category ?? 'other', 'en')}`;
  const description = [categoryLabel(shop.category ?? 'other', shop.language), shop.location?.address].filter(Boolean).join(', ');
  return { title, description, openGraph: { type: 'website', title, description, images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }] } };
}

export default async function ShopPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const shop = await shopForPage(slug, { countVisit: query.preview !== '1' });
  if (!shop) notFound();

  const owner = shop.language ?? 'hi';
  const lang = isSiteLanguage(query.lang) ? query.lang : owner;

  return (
    <div className="site-page">
      <main className="site" lang={lang} dir={textDir(lang)}>
        <SiteLanguageMenu lang={lang} extra={query.preview === '1' ? '&preview=1' : ''} />
        <ShopSite shop={shop} lang={lang} />
      </main>
      <TrackTaps slug={slug} />
    </div>
  );
}
