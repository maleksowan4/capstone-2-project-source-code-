import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { setSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;

    // Basic validation
    if (!name || !email || !password || !role) {
      return NextResponse.redirect(new URL(`/register?error=empty&role=${role}`, request.url));
    }

    if (role !== 'volunteer' && role !== 'organization') {
      return NextResponse.redirect(new URL(`/register?error=invalid_role&role=${role}`, request.url));
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.redirect(new URL(`/register?error=email_exists&role=${role}`, request.url));
    }

    // Hash the password securely
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert the new user into the database
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role as 'volunteer' | 'organization',
      },
      select: { id: true, name: true, role: true },
    });

    // Set the session cookie automatically for the new user
    await setSession({
      id: newUser.id,
      name: newUser.name,
      role: newUser.role,
    });

    // Redirect to the profile setup page so the user completes their required fields
    return NextResponse.redirect(new URL('/profile?new=true', request.url));

  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.redirect(new URL('/register?error=server', request.url));
  }
}
