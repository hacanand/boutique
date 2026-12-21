import { NextResponse } from 'next/server';
import { token } from '@/lib/auth';
import { timingSafeEqual, createHash } from 'crypto';

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)
    return NextResponse.json({error:'Admin login is not configured'}, {status:503});
  const hash = (value:string) => createHash('sha256').update(value).digest();
  if (typeof body?.password !== 'string' || !timingSafeEqual(hash(body.password), hash(expected)))
    return NextResponse.json({error:'Invalid password'}, {status:401});
  const maxAge = body.remember === true ? 30 * 86400 : 8 * 3600;
  const response = NextResponse.json({ok:true});
  response.cookies.set('boutique_session', await token(maxAge), {
    httpOnly:true, sameSite:'strict', secure:process.env.NODE_ENV==='production', path:'/', maxAge
  });
  return response;
}
