// Health check for Docker and hosting platforms.
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ ok: true });
}
