// A row that scrolls sideways forever. The items are drawn twice so the loop has no gap;
// the copy is hidden from screen readers. Hovering pauses it; reduced motion stops it.
export default function Marquee({ items, reverse = false, label, variant = 'light' }) {
  const row = (hidden) => (
    <ul className="marquee-row" aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <li key={`${hidden}-${i}`} lang={item.lang} dir={item.dir}>
          <span className="marquee-main">{item.text}</span>
          {item.note && <span className="marquee-note" lang="en" dir="ltr">{item.note}</span>}
        </li>
      ))}
    </ul>
  );
  return (
    <section className={`marquee marquee-${variant}${reverse ? ' is-reverse' : ''}`} aria-label={label}>
      <div className="marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </section>
  );
}
