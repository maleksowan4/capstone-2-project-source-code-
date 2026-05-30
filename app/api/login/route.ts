import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { setSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !password) {
      return NextResponse.redirect(new URL('/login?error=empty', request.url));
    }

    // Look up the user by email
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, password: true, role: true },
    });

    if (user) {
      // Verify the password
      const passwordMatch = await bcrypt.compare(password, user.password);

      if (passwordMatch) {
        await setSession({
          id: user.id,
          name: user.name,
          role: user.role,
        });

        const dashboardUrl = user.role === 'organization' ? '/org-dashboard' : '/volunteer-dashboard';
        return NextResponse.redirect(new URL(dashboardUrl, request.url));
      }
    }

    return NextResponse.redirect(new URL('/login?error=invalid', request.url));

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.redirect(new URL('/login?error=server', request.url));
  }
}
