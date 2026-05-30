import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'volunteer') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const formData = await request.formData();
    const eventId = formData.get('event_id') as string;

    if (!eventId) {
      return NextResponse.json({ error: 'Missing event ID' }, { status: 400 });
    }

    // Delete the application
    await prisma.application.deleteMany({
      where: {
        event_id: parseInt(eventId, 10),
        user_id: session.id,
      },
    });

    // Redirect back to the referring page or my-applications
    const referer = request.headers.get('referer');
    if (referer) {
      return NextResponse.redirect(new URL(referer, request.url));
    }

    return NextResponse.redirect(new URL('/my-applications?success=withdrawn', request.url));

  } catch (error) {
    console.error('Withdraw application error:', error);
    return NextResponse.redirect(new URL('/my-applications?error=server', request.url));
  }
}
