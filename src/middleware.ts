import { cookies as NextCookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function middleware() {
  const cookies = await NextCookies();

  const isAdmin = cookies.get('c2dbr.isAdmin');

  if (isAdmin?.value === 'false') {
    return NextResponse.error();
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/support/:path*',
};
