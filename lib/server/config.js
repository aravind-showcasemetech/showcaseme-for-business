import path from 'node:path';

// Every setting comes from the environment. Nothing here is a secret's default: with no keys
// the app runs fully on rules and the browser's own voice, and says "key not set" for the rest.

const env = (name) => {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : null;
};

// Read on every call, not once at import, so tests and restarts see the current environment.
// Upstash Redis keeps the shops on serverless hosts (Vercel's disk is read-only). Vercel's Upstash
// integration sets KV_REST_API_URL and KV_REST_API_TOKEN; Upstash's own console gives the
// UPSTASH_REDIS_REST_* pair. Either works.
const kvUrl = env('KV_REST_API_URL') ?? env('UPSTASH_REDIS_REST_URL');
const kvToken = env('KV_REST_API_TOKEN') ?? env('UPSTASH_REDIS_REST_TOKEN');

export const config = {
  dataDir: env('DATA_DIR') ?? path.join(process.cwd(), 'data'),
  kv: kvUrl && kvToken ? { url: kvUrl, token: kvToken } : null,
  gemini: {
    key: env('GEMINI_API_KEY'),
    model: env('GEMINI_MODEL'),
  },
  sarvam: {
    key: env('SARVAM_API_KEY'),
    sttModel: env('SARVAM_STT_MODEL'),
    ttsModel: env('SARVAM_TTS_MODEL'),
    ttsSpeaker: env('SARVAM_TTS_SPEAKER'),
  },
};

export const features = () => ({
  ai: Boolean(config.gemini.key && config.gemini.model),
  cloudSpeech: Boolean(config.sarvam.key),
  // Which store keeps the shops: only its name, never its address or token.
  storage: config.kv ? 'Upstash Redis' : 'files',
});

export function describeFeatures(log = console) {
  const f = features();
  if (config.gemini.key && !config.gemini.model) {
    log.warn('GEMINI_API_KEY is set but GEMINI_MODEL is not: AI understanding is off. Set GEMINI_MODEL (see .env.example).');
  }
  log.info(`Understanding: ${f.ai ? 'AI model, with rules as fallback' : 'rules (GEMINI_API_KEY not set)'}`);
  log.info(`Voice: ${f.cloudSpeech ? 'Sarvam AI speech, with the browser as fallback' : "the browser's own speech (SARVAM_API_KEY not set)"}`);
  if (config.kv) log.info('Storage: Upstash Redis');
  else if (process.env.VERCEL) log.warn('Storage: no Upstash Redis on Vercel, so shops live in /tmp and can disappear. Connect Upstash Redis to this project (README, "Deploy on Vercel").');
  else log.info(`Storage: files in ${config.dataDir}`);
}
