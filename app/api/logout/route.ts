import { NextResponse } from 'next/server';
import { clearSession } from '@/lib/session';

export async function GET(request: Request) {
  await clearSession();
  return NextResponse.redirect(new URL('/', request.url));
}

// In case someone tries to POST to logout
export async function POST(request: Request) {
  await clearSession();
  return NextResponse.redirect(new URL('/', request.url));
}
