// The sample websites on the landing page: one card per made-up shop, each a small picture of
// its real page. The picture is decoration (hidden from screen readers); the card says the same.
import ShopSite from '@/components/ShopSite';
import { EXAMPLES } from '@/lib/call/examples.js';
import { categoryLabel } from '@/lib/call/script.js';
import { SITE_LANGUAGE, textDir } from '@/lib/call/languages.js';

export default function Examples() {
  return (
    <ul className="examples-grid">
      {EXAMPLES.map(({ id, city, shop }) => {
        const language = SITE_LANGUAGE[shop.language];
        return (
          <li key={id} data-reveal>
            <a className="example-card" href={`/examples/${id}`}>
              <div className="example-device" aria-hidden="true">
                <div className="device-bar"><span /><span /><span /><em>/b/{id}</em></div>
                <div className="site" lang={shop.language} dir={textDir(shop.language)}>
                  <ShopSite shop={shop} lang={shop.language} sample />
                </div>
              </div>
              <div className="example-meta">
                <h3 lang={shop.language}>{shop.name}</h3>
                <p className="example-tags">
                  <span>{categoryLabel(shop.category, 'en')}</span>
                  <span>{city}</span>
                  <span>Owner spoke <span lang={shop.language}>{language.native}</span></span>
                </p>
                <span className="example-open">Open the full website <span aria-hidden="true">&rarr;</span></span>
              </div>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
