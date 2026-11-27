// A shop's public website: /b/<slug>. Rendered on the server for every visit, so changes made on
// a call show at once. "?lang=en" switches the labels to English; "?preview=1" is not counted.

import { notFound } from 'next/navigation';
import ShopSite from '@/components/ShopSite';
import TrackTaps from '@/components/TrackTaps';
import { shopForPage } from '@/lib/server/api.js';
import { categoryLabel } from '@/lib/call/script.js';
import { LANGUAGES } from '@/lib/nlu/lexicon.js';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const shop = await shopForPage(slug, { countVisit: false });
  if (!shop) return { title: 'Shop not found' };
  return {
    title: `${shop.name} | ${categoryLabel(shop.category ?? 'other', 'en')}`,
    description: [categoryLabel(shop.category ?? 'other', shop.language), shop.location?.address].filter(Boolean).join(', '),
  };
}

export default async function ShopPage({ params, searchParams }) {
  const { slug } = await params;
  const query = await searchParams;
  const shop = await shopForPage(slug, { countVisit: query.preview !== '1' });
  if (!shop) notFound();

  const owner = shop.language ?? 'hi';
  const lang = query.lang === 'en' || query.lang === owner ? query.lang : owner;
  const other = lang === 'en' ? owner : 'en';

  return (
    <div className="site-page">
      <main className="site" lang={lang}>
        {other !== lang && (
          <p className="site-lang">
            <a href={`?lang=${other}`}>{other === 'en' ? 'English' : LANGUAGES[other]?.native ?? other}</a>
          </p>
        )}
        <ShopSite shop={shop} lang={lang} />
      </main>
      <TrackTaps slug={slug} />
    </div>
  );
}
