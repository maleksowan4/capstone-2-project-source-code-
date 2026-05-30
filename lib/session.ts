import { cookies } from 'next/headers';

export type UserSession = {
  id: number;
  role: string;
  name: string;
};

// Extremely simple session management for beginners
// Note: For production, you should use encrypted JWT tokens (e.g. iron-session or NextAuth)
export async function getSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('voulnet_session');

  if (!sessionCookie) return null;

  try {
    const jsonString = Buffer.from(sessionCookie.value, 'base64').toString('utf-8');
    return JSON.parse(jsonString) as UserSession;
  } catch (e) {
    return null;
  }
}

export async function setSession(user: UserSession) {
  const cookieStore = await cookies();
  const jsonString = JSON.stringify(user);
  const base64String = Buffer.from(jsonString).toString('base64');
  
  cookieStore.set('voulnet_session', base64String, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7 // 1 week
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete('voulnet_session');
}
