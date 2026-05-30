import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

function redirectAfterPost(pathname: string, request: Request) {
  return NextResponse.redirect(new URL(pathname, request.url), { status: 303 });
}

function wantsJson(request: Request) {
  return request.headers.get('accept')?.includes('application/json') ?? false;
}

export async function POST(request: Request) {
  let event_id = '';

  try {
    const jsonResponse = wantsJson(request);
    const session = await getSession();
    if (!session || session.role !== 'organization') {
      if (jsonResponse) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
      return redirectAfterPost('/login', request);
    }

    const formData = await request.formData();
    event_id = formData.get('event_id') as string;
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const location = formData.get('location') as string;
    const status = formData.get('status') as string;

    if (!title || !event_id) {
      if (jsonResponse) {
        return NextResponse.json({ error: 'Missing required event fields' }, { status: 400 });
      }
      return redirectAfterPost(`/edit-event/${event_id}?error=missing_fields`, request);
    }

    const eventIdNum = parseInt(event_id, 10);

    // Verify ownership — the event must belong to this org
    const ownedEvent = await prisma.event.findFirst({
      where: {
        id: eventIdNum,
        org_id: session.id,
      },
      select: { id: true },
    });

    if (!ownedEvent) {
      if (jsonResponse) {
        return NextResponse.json({ error: 'You are not allowed to update this event' }, { status: 403 });
      }
      return redirectAfterPost('/org-dashboard?error=unauthorized', request);
    }

    // Handle Banner File Upload
    const file = formData.get('banner_image_file') as File | null;
    let banner_image_path: string | undefined;

    if (file && file.size > 0 && file.name) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const filename = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      
      await mkdir(uploadDir, { recursive: true });
      
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);
      banner_image_path = `/uploads/${filename}`;
    }

    const updateData: {
      title: string;
      description: string;
      location: string;
      status: 'open' | 'closed' | 'completed';
      banner_image?: string;
    } = {
      title,
      description,
      location,
      status: status as 'open' | 'closed' | 'completed',
    };

    if (banner_image_path !== undefined) {
      updateData.banner_image = banner_image_path;
    }

    // Update the event
    await prisma.event.update({
      where: { id: eventIdNum },
      data: updateData,
    });

    if (jsonResponse) {
      return NextResponse.json({ success: true });
    }

    return redirectAfterPost(`/edit-event/${event_id}?success=updated`, request);

  } catch (error) {
    console.error('Update event error:', error);
    if (wantsJson(request)) {
      return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
    return redirectAfterPost(`/edit-event/${event_id}?error=server`, request);
  }
}
