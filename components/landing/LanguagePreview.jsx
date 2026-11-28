'use client';

// Pick a language and the sample shop's website redraws in it: labels, days, hours and the
// kind of shop change; the owner's own words stay as they said them.
import { useState } from 'react';
import ShopSite from '@/components/ShopSite';
import { SITE_LANGUAGES, textDir } from '@/lib/call/languages.js';
import { SAMPLE_SHOP } from '@/lib/call/sample-shop.js';

export default function LanguagePreview() {
  const [lang, setLang] = useState('hi');
  return (
    <div className="langs">
      <ul className="lang-chips" aria-label="Show the sample website in">
        {SITE_LANGUAGES.map((l) => (
          <li key={l.code}>
            <button
              type="button"
              className="lang-chip"
              aria-pressed={l.code === lang}
              onClick={() => setLang(l.code)}
            >
              <span lang={l.code} dir={l.dir}>{l.native}</span>
              {l.code !== 'en' && <small>{l.name}</small>}
            </button>
          </li>
        ))}
      </ul>
      <div className="lang-preview">
        <div className="device">
          <div className="device-bar"><span /><span /><span /><em>/b/lakshmi-tailors</em></div>
          <div className="site" lang={lang} dir={textDir(lang)}>
            <ShopSite shop={SAMPLE_SHOP} lang={lang} sample />
          </div>
        </div>
        <p className="lang-note">Sample shop. Shop owners talk to the assistant in Hindi, English, Tamil, Telugu, Kannada, Bengali or Marathi today; customers read every shop in all 23 languages.</p>
      </div>
    </div>
  );
}
