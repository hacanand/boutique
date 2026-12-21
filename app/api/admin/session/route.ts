import { isAdmin } from '@/lib/auth';
export async function GET() {
  return Response.json({ authorized: await isAdmin() }, { headers: { 'Cache-Control': 'private, no-store' } });
}
