import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'organization') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { 
        event_id, 
        volunteer_id, 
        rating_commitment, 
        rating_punctuality, 
        rating_skill, 
        rating_teamwork, 
        rating_impact, 
        comment 
    } = await request.json();

    if (!event_id || !volunteer_id) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    await prisma.feedback.create({
        data: {
            event_id,
            volunteer_id,
            org_id: session.id,
            rating_commitment,
            rating_punctuality,
            rating_skill,
            rating_teamwork,
            rating_impact,
            comment
        }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Feedback Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
