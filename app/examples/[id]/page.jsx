// A sample shop website, full size: what an owner gets from one call. Made-up shops only.
import { notFound } from 'next/navigation';
import ShopSite from '@/components/ShopSite';
import SiteLanguageMenu from '@/components/SiteLanguageMenu';
import { EXAMPLE } from '@/lib/call/examples.js';
import { categoryLabel } from '@/lib/call/script.js';
import { isSiteLanguage, textDir } from '@/lib/call/languages.js';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const example = EXAMPLE[id];
  if (!example) return { title: 'Sample not found' };
  return {
    title: `${example.shop.name} (sample) | Showcaseme for Business`,
    description: `A sample ${categoryLabel(example.shop.category, 'en').toLowerCase()} website made on one phone call.`,
    robots: { index: false },
  };
}

export default async function ExamplePage({ params, searchParams }) {
  const { id } = await params;
  const query = await searchParams;
  const example = EXAMPLE[id];
  if (!example) notFound();
  const { shop } = example;
  const lang = isSiteLanguage(query.lang) ? query.lang : shop.language;

  return (
    <div className="site-page">
      <p className="sample-banner">
        <span>Sample website of a made-up shop, so its buttons call no one.</span>
        <span className="sample-links">
          <a href="/#examples">All samples</a>
          <a href="/try">Make yours with one missed call</a>
        </span>
      </p>
      <main className="site" lang={lang} dir={textDir(lang)}>
        <SiteLanguageMenu lang={lang} />
        <ShopSite shop={shop} lang={lang} sample />
      </main>
    </div>
  );
}
