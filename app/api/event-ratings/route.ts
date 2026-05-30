import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'volunteer') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
        event_id, 
        org_id, 
        rating_organization, 
        rating_communication, 
        rating_event_quality, 
        comment 
    } = await request.json();

    if (!event_id || !org_id) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Ensure they only rate once
    const existing = await prisma.eventRating.findUnique({
        where: {
            event_id_volunteer_id: {
                event_id,
                volunteer_id: session.id
            }
        }
    });

    if (existing) {
        return NextResponse.json({ error: 'Already rated' }, { status: 400 });
    }

    await prisma.eventRating.create({
        data: {
            event_id,
            volunteer_id: session.id,
            org_id,
            rating_organization,
            rating_communication,
            rating_event_quality,
            comment
        }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Event Rating Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
