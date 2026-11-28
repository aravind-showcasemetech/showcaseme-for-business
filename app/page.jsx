// The landing page: the problem, how one phone call solves it, and a way to try it.
import './landing.css';
import Reveal from '@/components/landing/Reveal';
import Marquee from '@/components/landing/Marquee';
import LanguagePreview from '@/components/landing/LanguagePreview';
import Examples from '@/components/landing/Examples';

// Rendered per request so the open and closed badges on the sample shops are true right now.
export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Showcaseme for Business: your shop online, one missed call',
  description: 'Shop owners give a missed call, talk in their own language, and get a website before the call ends. No app, no form, no typing.',
};

const GREETINGS = [
  { text: 'नमस्ते', note: 'Hindi', lang: 'hi' },
  { text: 'வணக்கம்', note: 'Tamil', lang: 'ta' },
  { text: 'నమస్కారం', note: 'Telugu', lang: 'te' },
  { text: 'নমস্কার', note: 'Bengali', lang: 'bn' },
  { text: 'नमस्कार', note: 'Marathi', lang: 'mr' },
  { text: 'ನಮಸ್ಕಾರ', note: 'Kannada', lang: 'kn' },
  { text: 'નમસ્તે', note: 'Gujarati', lang: 'gu' },
  { text: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', note: 'Punjabi', lang: 'pa' },
  { text: 'നമസ്കാരം', note: 'Malayalam', lang: 'ml' },
  { text: 'ନମସ୍କାର', note: 'Odia', lang: 'or' },
  { text: 'آداب', note: 'Urdu', lang: 'ur', dir: 'rtl' },
  { text: 'নমস্কাৰ', note: 'Assamese', lang: 'as' },
  { text: 'प्रणाम', note: 'Maithili', lang: 'mai' },
  { text: 'ᱡᱚᱦᱟᱨ', note: 'Santali', lang: 'sat' },
  { text: 'खुलुमबाय', note: 'Bodo', lang: 'brx' },
  { text: 'খুরুমজরি', note: 'Manipuri', lang: 'mni' },
  { text: 'नमस्ते', note: 'Nepali', lang: 'ne' },
  { text: 'नमस्कार', note: 'Konkani', lang: 'kok' },
  { text: 'آداب', note: 'Kashmiri', lang: 'ks', dir: 'rtl' },
  { text: 'سلام', note: 'Sindhi', lang: 'sd', dir: 'rtl' },
  { text: 'राम राम', note: 'Dogri', lang: 'doi' },
  { text: 'नमः', note: 'Sanskrit', lang: 'sa' },
  { text: 'Hello', note: 'English', lang: 'en' },
];

const PHRASES = [
  { text: 'Sunday ko dukaan band rahegi' },
  { text: 'தையல் கடை', lang: 'ta' },
  { text: 'saade teen sau' },
  { text: 'ఆదివారం సెలవు', lang: 'te' },
  { text: 'naya item add karo' },
  { text: 'রবিবার বন্ধ', lang: 'bn' },
  { text: 'meri website sunao' },
  { text: 'ಸೋಮವಾರದಿಂದ ಶನಿವಾರದವರೆಗೆ', lang: 'kn' },
  { text: 'chai das rupaye' },
  { text: 'phir se boliye' },
  { text: 'चहा दहा रुपये', lang: 'mr' },
  { text: 'subah das se raat nau' },
];

const PROBLEMS = [
  { big: '6.3 crore', text: 'micro, small and medium businesses in India, and over 99% of them are micro: one person or a family running a shop.', source: 'Ministry of MSME, NSS 73rd round' },
  { big: '1 in 10', text: 'Indians speaks English. Website builders, sign-up forms and dashboards are written for that one.', source: 'Census of India 2011' },
  { big: 'Email, password, type', text: 'Every tool starts with a form on a small screen. Owners give up halfway, or pay someone once and the site is never updated.' },
  { big: 'Every day', text: 'Prices change, a holiday comes, a new item arrives. Nothing online says so, so customers phone just to ask "are you open today?"' },
];

const STEPS = [
  { title: 'Give a missed call', text: 'The owner rings our number and hangs up. Nothing to download, nothing to sign up for.', quote: null, icon: 'missed' },
  { title: 'We call back in their language', text: 'Hindi, English, Tamil, Telugu, Kannada, Bengali or Marathi, even mixed in one sentence. They just talk.', quote: 'Monday se Saturday, subah das se raat nau, Sunday band', icon: 'talk' },
  { title: 'Every answer, read back', text: 'Nothing is saved until the owner says yes. A correction like "No, not 350, 300" fixes it in one go.', quote: 'Blouse stitching 350 रुपये। सही है?', icon: 'check' },
  { title: 'Website live before the call ends', text: 'With Call, WhatsApp and Directions buttons, readable in 23 languages. The link goes out on WhatsApp and SMS.', quote: null, icon: 'site' },
  { title: 'Call again to change it', text: 'A holiday, a new item, a new price: one sentence on a call and the website changes.', quote: 'Sunday ko dukaan band rahegi', icon: 'edit' },
  { title: 'A Monday call with the numbers', text: 'How many people saw the website, called, sent a WhatsApp message or asked for directions last week.', quote: null, icon: 'chart' },
];

function Icon({ name }) {
  const paths = {
    missed: <><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /><path d="M15 3l6 6M21 3l-6 6" /></>,
    talk: <><path d="M4 5h16v11H9l-5 4z" /><path d="M8 10h8M8 13h5" /></>,
    check: <><circle cx="12" cy="12" r="9" /><path d="M8 12.5l2.5 2.5L16 9.5" /></>,
    site: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 14h8" /></>,
    edit: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="M13 7l4 4" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
  };
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      <Reveal />
      <div className="scroll-progress" aria-hidden="true" />

      <header className="nav">
        <a className="nav-brand" href="#top">Showcaseme for Business</a>
        <nav aria-label="Sections">
          <a href="#demo">Demo</a>
          <a href="#problem">The problem</a>
          <a href="#how">How it works</a>
          <a href="#examples">Examples</a>
          <a href="#languages">Languages</a>
        </nav>
        <a className="cta cta-small" href="/try">Try the call</a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-copy" data-reveal>
            <p className="eyebrow">For kirana stores, tailors, salons, mechanics and every local shop</p>
            <h1>Your shop online.<br /><span className="hl">One missed call.</span></h1>
            <p className="lead">
              The owner talks in their own language. Our assistant calls back, asks a few questions, reads every
              answer back, and puts the shop&apos;s website live before the call ends. No app, no form, no typing.
            </p>
            <div className="cta-row">
              <a className="cta" href="/try">Give a missed call</a>
              <a className="cta cta-ghost" href="#demo">Watch the demo</a>
            </div>
            <ul className="hero-facts">
              <li><strong>7</strong> languages on the call</li>
              <li><strong>23</strong> languages on every website</li>
              <li><strong>0</strong> forms to fill</li>
            </ul>
          </div>

          <div className="hero-visual" aria-label="A call in progress, and the website it makes">
            <div className="call-card">
              <div className="call-card-head"><span className="dot" /> Showcaseme for Business <em>01:12</em></div>
              <ol className="chat">
                <li className="bot" lang="hi">आपकी दुकान का नाम क्या है?</li>
                <li className="me">Lakshmi Tailors</li>
                <li className="bot" lang="hi">Lakshmi Tailors। सही है?</li>
                <li className="me" lang="hi">हाँ</li>
                <li className="bot" lang="hi">आप क्या बेचते हैं और किस दाम पर?</li>
                <li className="me">Blouse stitching saade teen sau, fall pico pachaas</li>
                <li className="bot" lang="hi">Blouse stitching 350 रुपये, Fall pico 50 रुपये। सही है?</li>
              </ol>
            </div>
            <div className="mini-site">
              <p className="mini-kind" lang="hi">सिलाई की दुकान</p>
              <p className="mini-name">Lakshmi Tailors</p>
              <span className="mini-open" lang="hi">अभी खुला है</span>
              <ul>
                <li><span>Blouse stitching</span><b>₹350</b></li>
                <li><span>Fall pico</span><b>₹50</b></li>
              </ul>
              <div className="mini-actions"><span>Call</span><span>WhatsApp</span><span>Directions</span></div>
            </div>
          </div>
        </section>

        <Marquee items={GREETINGS} label="Greetings in India's languages" />

        <section id="demo" className="demo">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Product demo</p>
            <h2>See it work in two minutes.</h2>
            <p>A setup call in Hindi, the website it makes, the 23 languages it reads in, and an update call. Recorded from this prototype; the narration voice and the music are from ElevenLabs.</p>
          </div>
          <div className="demo-frame" data-reveal>
            <video controls preload="none" playsInline poster="/demo/poster.jpg" width="1920" height="1080">
              <source src="/demo/showcaseme-for-business-demo.mp4" type="video/mp4" />
              <track kind="captions" src="/demo/captions.vtt" srcLang="en" label="English" />
              <a href="/demo/showcaseme-for-business-demo.mp4">Download the demo video</a>
            </video>
          </div>
          <p className="demo-links">
            Also on YouTube: <a href="https://youtu.be/h_NqUW6yq4g" target="_blank" rel="noopener">youtu.be/h_NqUW6yq4g</a>
          </p>
        </section>

        <section id="problem" className="problem">
          <div className="problem-sticky">
            <p className="eyebrow">The problem</p>
            <h2>India&apos;s shops are open. Online, many of them don&apos;t exist.</h2>
            <p>
              When someone nearby searches for a tailor, a kirana store or a mechanic, they find the shops that are
              online. Every tool that could put a shop online starts with an English form, so the shops that serve
              most of India stay invisible.
            </p>
          </div>
          <ol className="problem-cards">
            {PROBLEMS.map((p) => (
              <li key={p.big} className="problem-card" data-reveal>
                <p className="problem-big">{p.big}</p>
                <p>{p.text}</p>
                {p.source && <p className="source">Source: {p.source}</p>}
              </li>
            ))}
          </ol>
        </section>

        <section id="how" className="how">
          <div className="section-head" data-reveal>
            <p className="eyebrow">How it works</p>
            <h2>One call. Six steps. Zero typing.</h2>
          </div>
          <ol className="stack">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`stack-card tone-${i % 3}`} style={{ '--i': i }}>
                <div className="stack-num">{String(i + 1).padStart(2, '0')}</div>
                <div className="stack-body">
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  {s.quote && <p className="stack-quote">&ldquo;{s.quote}&rdquo;</p>}
                </div>
                <Icon name={s.icon} />
              </li>
            ))}
          </ol>
        </section>

        <section id="examples" className="examples">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Sample websites</p>
            <h2>What one call makes.</h2>
            <p>Six made-up shops, each set up by its owner talking in their own language. Tap one to open the full website.</p>
          </div>
          <Examples />
        </section>

        <section className="features">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Built for how India talks</p>
            <h2>Voice is not a feature here. It is the whole product.</h2>
          </div>
          <div className="bento">
            <article className="tile tile-talk" data-reveal>
              <h3>Talk, don&apos;t type</h3>
              <p>Owners answer the way they talk to a customer. Mixed Hindi and English in one sentence is fine.</p>
              <div className="tile-chat">
                <p className="me">Monday se Saturday, subah das se raat nau, Sunday band</p>
                <p className="bot" lang="hi">सोमवार से शनिवार, सुबह 10 बजे से रात 9 बजे तक, रविवार बंद। सही है?</p>
                <p className="me" lang="hi">हाँ</p>
              </div>
            </article>
            <article className="tile tile-numbers" data-reveal>
              <h3>Spoken prices, understood</h3>
              <ul className="pills">
                <li><span>dedh sau</span>₹150</li>
                <li><span>saade teen sau</span>₹350</li>
                <li><span lang="ta">முந்நூற்று ஐம்பது</span>₹350</li>
                <li><span>three fifty</span>₹350</li>
                <li><span lang="bn">সাড়ে তিনশো</span>₹350</li>
              </ul>
            </article>
            <article className="tile tile-23" data-reveal>
              <p className="tile-huge">23</p>
              <h3>languages on every website</h3>
              <p>Customers pick theirs. Urdu, Kashmiri and Sindhi read right to left.</p>
            </article>
            <article className="tile tile-check" data-reveal>
              <h3>Never guesses</h3>
              <p>Every answer is read back. Nothing is saved, and nothing goes live, without a spoken yes.</p>
            </article>
            <article className="tile tile-help" data-reveal>
              <h3>Help when stuck</h3>
              <p><q>Phir se boliye</q> repeats the question. <q>Samajh nahi aaya</q> explains it with an example.</p>
            </article>
            <article className="tile tile-listen" data-reveal>
              <h3>Hear your website</h3>
              <p><q>Meri website sunao</q> reads the whole site aloud, for owners who never look at a screen.</p>
            </article>
            <article className="tile tile-noise" data-reveal>
              <h3>Noise, silence, bad lines</h3>
              <p>An unclear answer is asked again, then narrowed, then the keypad is offered. After three silences it calls back later and carries on from the same question.</p>
            </article>
            <article className="tile tile-monday" data-reveal>
              <h3>The Monday call</h3>
              <dl className="stats">
                <div><dt>Visits</dt><dd>42</dd></div>
                <div><dt>Calls</dt><dd>9</dd></div>
                <div><dt>WhatsApp</dt><dd>5</dd></div>
                <div><dt>Directions</dt><dd>3</dd></div>
              </dl>
              <p className="tile-small">Sample numbers. Real ones come from taps on the shop&apos;s page.</p>
            </article>
            <article className="tile tile-phone" data-reveal>
              <h3>Works on any phone</h3>
              <p>A missed call and a call back: no smartphone, app or email needed to set up a shop.</p>
              <p className="tile-small">In this prototype the call runs in your browser. Next: a real phone number.</p>
            </article>
          </div>
        </section>

        <Marquee items={PHRASES} reverse label="Things shop owners say" variant="dark" />

        <section id="languages" className="languages">
          <div className="section-head" data-reveal>
            <p className="eyebrow">Every Indian language</p>
            <h2>One shop. Read in 23 languages.</h2>
            <p>Tap a language. The labels, days and hours change; the owner&apos;s own words stay as they said them.</p>
          </div>
          <LanguagePreview />
        </section>

        <section className="final" data-reveal>
          <h2>Give a missed call.<br />Get a website.</h2>
          <p>Try the whole call in your browser: talk, or watch a sample call in Hindi, English or Tamil.</p>
          <a className="cta cta-light" href="/try">Try the call</a>
        </section>
      </main>

      <footer className="landing-foot">
        <p>Prototype for India Runs on Voice (Scaler × Wispr Flow).</p>
      </footer>
    </div>
  );
}
