// A shop's public website: /b/<slug>. Rendered on the server for every visit, so changes made on
// a call show at once. "?lang=ta" (any of 23 languages) switches the labels; "?preview=1" is not counted.

import { notFound } from 'next/navigation';
import ShopSite from '@/components/ShopSite';
import TrackTaps from '@/components/TrackTaps';
import { shopForPage } from '@/lib/server/api.js';
import { categoryLabel } from '@/lib/call/script.js';
import { SITE_LANGUAGES, SITE_LANGUAGE, isSiteLanguage, textDir } from '@/lib/call/languages.js';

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
  const lang = isSiteLanguage(query.lang) ? query.lang : owner;
  const href = (code) => `?lang=${code}${query.preview === '1' ? '&preview=1' : ''}`;

  return (
    <div className="site-page">
      <main className="site" lang={lang} dir={textDir(lang)}>
        <details className="site-langs">
          <summary aria-label="Choose a language">{SITE_LANGUAGE[lang].native}</summary>
          <ul>
            {SITE_LANGUAGES.map((l) => (
              <li key={l.code}>
                <a href={href(l.code)} lang={l.code} dir={l.dir} aria-current={l.code === lang ? 'true' : undefined}>
                  {l.native}
                  {l.code !== 'en' && <small lang="en" dir="ltr">{l.name}</small>}
                </a>
              </li>
            ))}
          </ul>
        </details>
        <ShopSite shop={shop} lang={lang} />
      </main>
      <TrackTaps slug={slug} />
    </div>
  );
}
