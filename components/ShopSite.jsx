// The shop's public website. The same component draws the live page (/b/<slug>, on the server)
// and the preview beside the call (in the browser), so what the owner hears confirmed is exactly
// what customers see. React escapes every value, so nothing an owner says can become markup.

import { categoryLabel, hoursName, dateName } from '@/lib/call/script.js';
import { openState } from '@/lib/call/shop.js';
import { labels, links, formatPrice } from '@/lib/call/site.js';

function Empty({ children }) {
  return <span className="site-empty">{children}</span>;
}

function Action({ kind, label, href, sample }) {
  if (!href) return <span className={`site-btn site-btn-${kind} is-off`}>{label}</span>;
  // A sample shop's number is made up and may belong to a real person, so its buttons go nowhere.
  if (sample) return <span className={`site-btn site-btn-${kind} is-sample`} aria-disabled="true">{label}</span>;
  return (
    <a
      className={`site-btn site-btn-${kind}`}
      href={href}
      data-track={kind}
      rel="noopener"
      target={kind === 'call' ? undefined : '_blank'}
    >
      {label}
    </a>
  );
}

/**
 * @param shop     the shop record
 * @param lang     language for the labels: the owner's language or 'en'; the owner's own words stay as said
 * @param pending  { step, value } heard but not yet confirmed: shown in grey in the preview
 * @param sample   a made-up shop: the call, WhatsApp and directions buttons are drawn but go nowhere
 */
export default function ShopSite({ shop, lang = shop.language ?? 'en', pending = null, now = new Date(), sample = false }) {
  const L = labels(lang);
  const isPending = (step) => pending?.step === step;
  const view = { ...shop };
  if (isPending('name')) view.name = pending.value;
  if (isPending('category')) view.category = pending.value;
  if (isPending('hours')) view.hours = pending.value;
  if (isPending('location')) view.location = pending.value;
  const items = [
    ...(shop.items ?? []),
    ...(isPending('items') ? pending.value.map((x) => ({ ...x, pending: true })) : []),
  ];
  const grey = (step) => (isPending(step) ? 'pending' : undefined);

  const state = view.hours ? openState(view, now) : null;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
  const holidays = (shop.holidays ?? []).filter((d) => d >= today);
  const l = links(view);

  return (
    <>
      <header className="site-head">
        <p className={['site-kind', grey('category')].filter(Boolean).join(' ')}>
          {view.category ? categoryLabel(view.category, lang) : <Empty>{L.missing}</Empty>}
        </p>
        <h1 className={['site-name', grey('name')].filter(Boolean).join(' ')}>{view.name || <Empty>...</Empty>}</h1>
        {state && (
          <span className={`site-badge ${state.open ? 'is-open' : 'is-closed'}`}>
            {state.holiday ? L.closedToday : state.open ? L.openNow : L.closedNow}
          </span>
        )}
      </header>

      <section className="site-section">
        <h2>{L.prices}</h2>
        {items.length ? (
          <ul className="site-items">
            {items.map((x, i) => (
              <li key={`${x.name}-${i}`} className={x.pending ? 'pending' : undefined}>
                <span>{x.name}</span>
                <span className="site-price">
                  {x.price == null ? '' : `₹${formatPrice(x.price)}`}
                  {x.price != null && x.unit && L.perUnit[x.unit] ? <small> {L.perUnit[x.unit]}</small> : null}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p><Empty>{L.missing}</Empty></p>
        )}
      </section>

      <section className="site-section">
        <h2>{L.hours}</h2>
        <p className={grey('hours')}>{view.hours ? hoursName(view.hours, lang) : <Empty>{L.missing}</Empty>}</p>
        {holidays.length > 0 && (
          <p className="site-holidays">
            <strong>{L.holidays}:</strong> {holidays.map((d) => dateName(d, lang)).join(', ')}
          </p>
        )}
      </section>

      <section className="site-section">
        <h2>{L.address}</h2>
        <p className={grey('location')}>{view.location?.address || <Empty>{L.missing}</Empty>}</p>
      </section>

      <nav className="site-actions">
        <Action kind="call" label={L.call} href={l.call} sample={sample} />
        <Action kind="whatsapp" label={L.whatsapp} href={l.whatsapp} sample={sample} />
        <Action kind="directions" label={L.directions} href={l.directions} sample={sample} />
      </nav>
      <footer className="site-foot">{L.madeBy}</footer>
    </>
  );
}
