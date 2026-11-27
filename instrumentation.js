// Runs once when the server starts: says in the log what is switched on and what is not.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { describeFeatures } = await import('./lib/server/config.js');
  const { log } = await import('./lib/server/http.js');
  describeFeatures(log);
}
