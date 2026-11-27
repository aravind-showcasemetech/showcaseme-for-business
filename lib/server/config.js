import path from 'node:path';

// Every setting comes from the environment. Nothing here is a secret's default: with no keys
// the app runs fully on rules and the browser's own voice, and says "key not set" for the rest.

const env = (name) => {
  const v = process.env[name];
  return v && v.trim() ? v.trim() : null;
};

// Read on every call, not once at import, so tests and restarts see the current environment.
export const config = {
  dataDir: env('DATA_DIR') ?? path.join(process.cwd(), 'data'),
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
});

export function describeFeatures(log = console) {
  const f = features();
  if (config.gemini.key && !config.gemini.model) {
    log.warn('GEMINI_API_KEY is set but GEMINI_MODEL is not: AI understanding is off. Set GEMINI_MODEL (see .env.example).');
  }
  log.info(`Understanding: ${f.ai ? 'AI model, with rules as fallback' : 'rules (GEMINI_API_KEY not set)'}`);
  log.info(`Voice: ${f.cloudSpeech ? 'Sarvam AI speech, with the browser as fallback' : "the browser's own speech (SARVAM_API_KEY not set)"}`);
}
