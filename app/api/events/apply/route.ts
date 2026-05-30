import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const session = await getSession();

    // Only volunteers can apply
    if (!session || session.role !== 'volunteer') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const contentType = request.headers.get('content-type') || '';
    let eventIdNum: number | null = null;
    let event_id: string = '';

    if (contentType.includes('application/json')) {
      const body = await request.json();
      event_id = String(body.event_id || '');
      eventIdNum = event_id ? parseInt(event_id, 10) : null;
    } else {
      const formData = await request.formData();
      event_id = formData.get('event_id') as string;
      eventIdNum = event_id ? parseInt(event_id, 10) : null;
    }

    if (!eventIdNum) {
      if (contentType.includes('application/json')) {
        return NextResponse.json({ error: 'missing_event' }, { status: 400 });
      }
      return NextResponse.redirect(new URL('/volunteer-dashboard?error=missing_event', request.url));
    }

    // Check if already applied
    const existing = await prisma.application.findFirst({
      where: {
        event_id: eventIdNum,
        user_id: session.id,
      },
      select: { id: true },
    });

    if (!existing) {
      await prisma.application.create({
        data: {
          event_id: eventIdNum,
          user_id: session.id,
          status: 'pending',
        },
      });
    }

    if (contentType.includes('application/json')) {
      return NextResponse.json({ success: true, applied: true });
    }

    return NextResponse.redirect(new URL(`/events/${event_id}?success=applied`, request.url));

  } catch (error) {
    console.error('Apply error:', error);
    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      return NextResponse.json({ error: 'server_error' }, { status: 500 });
    }
    const formData = await request.formData().catch(() => null);
    const event_id = formData?.get('event_id') || '';
    return NextResponse.redirect(new URL(`/events/${event_id}?error=server`, request.url));
  }
}
