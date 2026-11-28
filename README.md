# Showcaseme for Business: voice prototype

A kirana owner, a tailor or a salon owner gives one missed call. Our assistant calls back, talks with
them in their own language, and publishes their shop's website before the call ends. To change
anything later, they call again: "Sunday ko dukaan band rahegi". Every Monday a call tells them how
many people visited, called, sent a WhatsApp message or asked for directions.

No app, no form, no typing, no English needed. Theme: **Livelihoods and small business**.

This repository is the working prototype for India Runs on Voice (Scaler × Wispr Flow), written
during the hackathon, 27 to 30 November 2026.

**Demo video (2:22):** <https://youtu.be/h_NqUW6yq4g>: a setup call in Hindi, the website it makes,
the 23 languages it reads in, and an update call. Every scene is recorded from this app.

**Live:** <https://showcaseme-for-business.vercel.app> (open **Try the call** in Chrome or Edge, or play
a sample call).

## Run it

```bash
docker compose up
```

Open <http://localhost:3000> for the landing page (a two-minute product demo video, the problem, how
it works, sample websites, the languages), then
**Try the call**, or go straight to <http://localhost:3000/try> in **Chrome or Edge** (their speech
recognition is built in). Allow the microphone and press **Give a missed call**. No keys are needed:
everything below works without them.

Every shop's website can be read in **23 languages**: India's 22 scheduled languages and English. A
customer picks theirs from the menu on the shop's page (`/b/<shop>?lang=ta`); Urdu, Kashmiri and Sindhi
read right to left. The owner talks to the assistant in seven of them today (below).

To see what a finished website looks like without making a call, open one of the six sample shops
on the landing page (`/examples/<shop>`): a kirana in Patna (Hindi), a tailor in Madurai (Tamil), a
salon in Hyderabad (Telugu), a mechanic in Bengaluru (Kannada), a tiffin centre in Pune (Marathi)
and a sweet shop in Kolkata (Bengali). They are made up, and their Call and WhatsApp buttons go
nowhere.

One Next.js app does everything: the call page, the shops' public pages and the API routes. There is
no separate backend.

No microphone? Press **Play a sample call** (Hindi, English or Tamil). The owner's side is scripted
and spoken aloud; the assistant, the understanding and the website are the real thing, and the sample
goes on to a second call that changes the website. Or open **Test options**, tick **Test without a
microphone**, and type what the owner would say.

Without Docker (Node 20.9 or newer):

```bash
npm ci
npm run dev
```

Then open <http://localhost:3000>. Shops are saved in `./data` (set `DATA_DIR` to change it).

## What to say

The assistant greets you in Hindi and asks which language to use. A sample call:

| You say | The assistant says back |
|---|---|
| "Hindi" | "Theek hai, Hindi mein baat karte hain. Aapki dukaan ka naam kya hai?" |
| "Lakshmi Tailors" | "Lakshmi Tailors. Sahi hai?" |
| "Haan" | "Aap kya kaam karte hain?" |
| "Silai ka kaam" | "Silai ki dukaan. Sahi hai?" |
| "Blouse stitching saade teen sau, fall pico pachaas" | "Blouse stitching 350 rupaye, fall pico 50 rupaye. Sahi hai?" |
| "No, not 350, 300" | "Blouse stitching 300 rupaye, fall pico 50 rupaye. Sahi hai?" |
| "Haan", then "bas" | "Dukaan kin dinon mein, kitne baje se kitne baje tak khuli rehti hai?" |
| "Monday se Saturday, subah das se raat nau, Sunday band" | "Somvaar se Shanivaar, subah 10 baje se raat 9 baje tak, Ravivaar band. Sahi hai?" |
| "Gandhi Nagar, bus stand ke saamne, Madurai" | read back, then "Customers isi number par WhatsApp kar sakte hain?" |
| "Haan" | a two-sentence summary, then "Website abhi live kar dein?" |
| "Haan" | "Ho gaya! Aapki website live hai..." |

The website on the right fills in as you talk: grey while the assistant reads an answer back,
black once you say yes. After publishing, open the live page at `/b/<shop-name>`.

At any point in a call:

- **"Phir se boliye"** (or "say that again", "மறுபடியும் சொல்லுங்க", "మళ్ళీ చెప్పండి") repeats the last thing the assistant said.
- **"Samajh nahi aaya"** (or "what do you mean", "புரியல", "বুঝলাম না") explains the question with an example.
- **"Meri website sunao"** (or "read my website", "నా వెబ్‌సైట్ చదవండి") reads the whole website aloud, so an
  owner who cannot read never has to look at a screen.

None of these count as a failed answer.

Then try:

- **Call again** (Published shops, "Call again to change it"): "Sunday ko dukaan band rahegi",
  "naya item add karo, 40 rupaye ka" (it asks which item), "blouse stitching ka daam 300 kar do",
  "fall pico hata do", "har Sunday band", "timing badlo, subah 9 se raat 8".
- **The Monday call** ("Play the Monday call"): it reads out the real taps on the shop page from the
  last 7 days. Tap Call, WhatsApp or Directions on the live page first to see the numbers change.
- **Other languages**: say "Tamil", "Telugu", "Kannada", "Bangla", "Marathi" or "English" at the start.

## How the call works

1. **Missed call, call back.** The owner rings and hangs up; the call back comes 3 seconds later.
2. **Language.** The owner names a language or just starts speaking in it (cloud voice detects it).
3. **One question at a time**: shop name, kind of work, items and prices (up to 10, "bas" to
   finish), opening days and hours, address with a landmark, WhatsApp number.
4. **Every answer is read back and saved only on a yes.** "No" plus the right answer fixes it in one
   step ("No, not 350, 300" changes only that price).
5. **Summary and an explicit yes** before anything goes live; "no" asks which part to change.
6. The link goes to the owner on WhatsApp and SMS (shown on screen in the prototype).

### When things go wrong

| Situation | What the assistant does |
|---|---|
| Noise or a low-confidence answer (below 60%) | "Sorry, the line isn't clear. Please say that again." It blames the line, never the speaker. |
| Still not understood | Asks a narrower question ("Just the shop's name, please"); for a phone number it offers the keypad. |
| Third failure | Moves on, marks the detail as missing, and says it will ask on WhatsApp later. The website shows "Coming soon" there. |
| Silence | After about 7 seconds it asks again in fewer words; after three silences it says it will call back in 10 minutes and saves progress. The next missed call resumes at the same question. |
| Mixed languages | One sentence can mix Hindi and English ("Monday se Saturday, subah das se raat nau"). Spoken numbers and Indian fractions are read correctly: "dedh sau" 150, "dhai sau" 250, "saade teen sau" 350, "paune do sau" 175, "saade nau" 9:30. |
| Misheard words | Nothing is saved without a spoken yes. "Peeche" or "go back" returns to the previous question. |
| The owner talks over the assistant | With "Let the owner interrupt" on (use headphones), the assistant stops and listens. |
| The owner is unsure what to say | "Samajh nahi aaya" gets the question explained with an example; "phir se boliye" repeats it. |
| The server cannot be reached | The page reads the answer itself with the same rules and the call carries on. |

## Keys (optional)

Copy `.env.example` to `.env` and fill in what you have, then `docker compose up` again.

| Key | What it adds | Without it |
|---|---|---|
| `GEMINI_API_KEY` and `GEMINI_MODEL` | An AI model reads every answer, in any language and any mix, with the rules as fallback. | Built-in rules for all seven languages: names, kinds of shop, items and prices (spoken numbers included), days and hours, addresses, yes and no. |
| `SARVAM_API_KEY` | Sarvam AI speech: language detection from the first reply, code-mixed transcripts, natural Indian voices ("Use cloud voice" in Test options). | The browser's own speech recognition and voices. `/api/stt` and `/api/tts` answer "key not set". |
| `SITE_URL` | The public address in link previews (WhatsApp, X, LinkedIn), for example `https://shop.example.com`. | On Vercel, the project's production address; elsewhere `http://localhost:3000`. |
| `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`) | Shops are kept in Upstash Redis, which every server instance shares. Needed on Vercel and other serverless hosts. | Shops are kept in a JSON file in `DATA_DIR`. |

If the AI model or cloud speech is slow, fails or runs out of credit, the call falls back to the
rules and the browser's voice and keeps going.

## How it is built

Next.js (App Router), React and plain JavaScript. The only dependencies are `next`, `react` and
`react-dom`.

```
app/
  page.jsx            the landing page: problem, how it works, sample websites, features, languages
  landing.css         its styles: bento grid, marquees, sticky sections, scroll progress
  try/page.jsx        the call page
  b/[slug]/page.jsx   a shop's public website, rendered on the server for every visit
  examples/[id]/      a sample shop's website, full size
  api/...             API routes; each one points to its handler in lib/server/api.js
  healthz/route.js    health check
  icon.svg, favicon.ico, apple-icon.png, manifest.js, opengraph-image.png
                      browser and home-screen icons, install manifest, link-preview image
public/
  demo/               the product demo video, its poster and captions (voice and music: ElevenLabs)
  icon-*.png          home-screen icons for the install manifest
components/
  CallDemo.jsx        the phone screen, captions, keypad, sample calls, published shops
  landing/            marquee, scroll reveal, the sample website cards, and the language picker
  SiteLanguageMenu.jsx the 23-language menu on a shop's page
  ShopSite.jsx        the shop's website, drawn the same way in the preview and on the live page
  TrackTaps.jsx       counts taps on Call, WhatsApp and Directions
lib/
  call/               the call itself and what it says; runs in the browser, on the server and in tests
    flow.js           a state machine from what was heard to what to say and do next
    script.js         everything the assistant says, in 7 languages, and how it reads values back
    shop.js, site.js  the shop record, the changes an owner can make, the page's labels and links
    languages.js      the 23 languages a website can be read in, with script direction
    samples.js        the scripted owner for the sample calls
    examples.js       the six made-up sample shops
  nlu/                rule-based understanding: numbers, yes/no, items, hours, address, changes
  server/             API handlers, checks on every input, the store (JSON file or Upstash Redis), optional AI and cloud speech
  client/             browser speech, cloud speech, sample voice, ring and street noise
test/                 53 tests: understanding in seven languages, websites in 23, the whole call, the sample calls and shops, the API, both stores
```

### From browser to phone line

The call (`lib/call/flow.js`) never touches audio. It takes events (`heard`, `silence`,
`keypad`) and returns actions (`say`, `update`, `publish`, `apply`, `end`). In the prototype the
browser's microphone and speaker produce and play them (`lib/client/voice.js`). For real phone calls,
a telephony provider's streaming webhook feeds the same events from the phone line and plays the
`say` actions back, with cloud speech for recognition and voice. The missed call becomes the
provider's missed-call number, and the link goes out through the WhatsApp Business API and SMS.

## Deploy on Vercel

The app runs on Vercel as it is, but Vercel's disk is read-only and its server instances come and
go, so shops need a shared store:

1. In the Vercel project, open **Storage**, choose **Upstash for Redis** (free plan is enough) and
   connect it to the project for all environments. This sets `KV_REST_API_URL` and
   `KV_REST_API_TOKEN`.
2. Redeploy. The log says `Storage: Upstash Redis`.

Without it the app still answers, keeping shops in `/tmp`, but a published shop can disappear or
be missing on another instance, and the log warns about it. Add the optional keys above in
**Settings → Environment Variables** the same way.

## Tests

```bash
npm test
```

## Limits of this prototype

- Talking needs Chrome or Edge; other browsers can use the typing mode.
- Browser voices depend on the device: if there is no voice for a language, the assistant's words
  show as captions and the call goes on.
- Without keys, the rules cover the ways of saying things listed in `lib/nlu/lexicon.js`
  for seven languages; unusual phrasings, dialects and long rambling answers need the AI key. The
  Tamil, Telugu, Kannada, Bengali and Marathi lines were written for this prototype and should be
  checked by native speakers.
- The website labels in the other 16 languages, and the price units ("per kg", "per plate") in all
  but English and Hindi, were also drafted for this prototype. Gujarati,
  Punjabi, Malayalam, Odia, Assamese, Urdu and Nepali are closest to ready; Konkani, Maithili, Dogri,
  Bodo, Sanskrit, Kashmiri, Sindhi, Manipuri and Santali most need a native speaker's review. Day and
  month names come from the browser's own language data, so they are standard everywhere.
- Santali is written in Ol Chiki, which some devices cannot show without the Noto Sans Ol Chiki font
  (the page loads it when online).
- WhatsApp and SMS messages are shown on screen, not sent.
- A shop can only be changed from its own phone number, checked on the server; real phone calls
  would prove the number through the phone line itself.
- The server stores the shop details only. It does not keep audio or call transcripts.

