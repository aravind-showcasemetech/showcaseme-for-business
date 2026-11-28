// The language menu on a shop's website: all 23 languages, as plain links (works without JavaScript).
import { SITE_LANGUAGES, SITE_LANGUAGE } from '@/lib/call/languages.js';

export default function SiteLanguageMenu({ lang, extra = '' }) {
  return (
    <details className="site-langs">
      <summary aria-label="Choose a language">{SITE_LANGUAGE[lang].native}</summary>
      <ul>
        {SITE_LANGUAGES.map((l) => (
          <li key={l.code}>
            <a href={`?lang=${l.code}${extra}`} lang={l.code} dir={l.dir} aria-current={l.code === lang ? 'true' : undefined}>
              {l.native}
              {l.code !== 'en' && <small lang="en" dir="ltr">{l.name}</small>}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
