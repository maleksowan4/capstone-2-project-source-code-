import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'organization') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { event_id, user_id, status } = await request.json();

    if (!event_id || !user_id || !status) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Upsert attendance
    const existing = await prisma.attendance.findFirst({
        where: { event_id, user_id }
    });

    if (existing) {
        await prisma.attendance.update({
            where: { id: existing.id },
            data: { status }
        });
    } else {
        await prisma.attendance.create({
            data: {
                event_id,
                user_id,
                status
            }
        });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Attendance Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
