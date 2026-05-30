import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'organization') {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const resolvedParams = await params;
    const applicationId = parseInt(resolvedParams.id, 10);

    const formData = await request.formData();
    const newStatus = formData.get('status') as string;
    const eventId = formData.get('event_id') as string;

    if (!newStatus || !eventId) {
      return NextResponse.redirect(new URL(`/manage-event/${eventId}?error=missing_data`, request.url));
    }

    // Verify that this org owns the event the application belongs to
    const application = await prisma.application.findFirst({
      where: {
        id: applicationId,
        event: {
          org_id: session.id,
        },
      },
      select: { id: true },
    });

    if (!application) {
      return NextResponse.redirect(new URL(`/manage-event/${eventId}?error=unauthorized`, request.url));
    }

    // Update status
    await prisma.application.update({
      where: { id: applicationId },
      data: { status: newStatus as any },
    });

    return NextResponse.redirect(new URL(`/manage-event/${eventId}?success=updated`, request.url));

  } catch (error) {
    console.error('Update app error:', error);
    return NextResponse.redirect(new URL('/org-dashboard', request.url));
  }
}
