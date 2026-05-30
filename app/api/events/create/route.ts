import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

function redirectAfterPost(pathname: string, request: Request) {
  return NextResponse.redirect(new URL(pathname, request.url), { status: 303 });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'organization') {
      return redirectAfterPost('/login', request);
    }

    const formData = await request.formData();
    const title               = formData.get('title') as string;
    const description         = formData.get('description') as string;
    const category            = formData.get('category') as string;
    const event_date          = formData.get('event_date') as string; // YYYY-MM-DDTHH:MM
    const location            = formData.get('location') as string;
    const required_volunteers = parseInt(formData.get('required_volunteers') as string) || 1;

    // Handle Banner File Upload
    const file = formData.get('banner_image_file') as File | null;
    const hasBannerFile = Boolean(file && file.size > 0 && file.name);
    let banner_image_path = null;

    if (!title || !event_date || !category || !hasBannerFile) {
      return redirectAfterPost('/create-event?error=missing_fields', request);
    }

    if (file && hasBannerFile) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const filename = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      
      await mkdir(uploadDir, { recursive: true });
      
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);
      banner_image_path = `/uploads/${filename}`;
    }

    // Skills are arrays submitted from the form
    const skillIds = formData.getAll('skills[]') as string[];

    // --- 1. Create the event (with its skills in one query) ---
    await prisma.event.create({
      data: {
        org_id:              session.id,
        title,
        description,
        banner_image:        banner_image_path,
        category,
        event_date:          new Date(event_date),
        location,
        required_volunteers,
        status:              'open',
        // Nest-create the event_skills in the same operation
        skills: {
          create: skillIds.map((skillId) => ({
            skill_id: parseInt(skillId, 10),
            weight:   parseFloat(formData.get(`weights[${skillId}]`) as string) || 1,
          })),
        },
      },
      select: { id: true },
    });

    return redirectAfterPost('/org-dashboard?success=event_created', request);

  } catch (error) {
    console.error('Create event error:', error);
    return redirectAfterPost('/create-event?error=server', request);
  }
}
