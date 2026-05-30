import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import type { Prisma } from '@prisma/client';

function redirectAfterPost(pathname: string, request: Request) {
  return NextResponse.redirect(new URL(pathname, request.url), { status: 303 });
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return redirectAfterPost('/login', request);
    }

    const formData = await request.formData();
    const name = formData.get('name') as string;
    const bio = formData.get('bio') as string;
    const phone = formData.get('phone') as string;
    const location = formData.get('location') as string;

    // Handle Profile Picture File Upload
    const file = formData.get('profile_pic_file') as File | null;
    let profile_pic_path = undefined;

    if (file && file.size > 0 && file.name) {
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      
      const filename = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      
      await mkdir(uploadDir, { recursive: true });
      
      const filePath = path.join(uploadDir, filename);
      await writeFile(filePath, buffer);
      profile_pic_path = `/uploads/${filename}`;
    }

    // For volunteers, handle skills, availability and interests
    const skillIds = formData.getAll('skills[]') as string[];
    const availabilityDays = formData.getAll('availability_days[]') as string[];
    const interests = formData.getAll('interests[]') as string[];

    if (!name) {
      return redirectAfterPost('/profile?error=missing_name', request);
    }

    // --- 1. Update basic user info ---
    const availabilityJson = JSON.stringify(availabilityDays);
    const interestsJson = JSON.stringify(interests);

    const updateData: Prisma.UserUpdateInput = {
      name,
      bio,
      phone: phone || null,
      location: location || null,
      interests: interestsJson,
      availability_days: availabilityJson,
    };

    if (profile_pic_path !== undefined) {
      updateData.profile_pic = profile_pic_path;
    }

    await prisma.user.update({
      where: { id: session.id },
      data: updateData,
    });

    // --- 2. Update user skills (volunteers only) ---
    if (session.role === 'volunteer') {
      // Clear existing skills
      await prisma.userSkill.deleteMany({
        where: { user_id: session.id },
      });

      // Insert the new skills
      if (skillIds.length > 0) {
        await prisma.userSkill.createMany({
          data: skillIds.map((skillId) => ({
            user_id: session.id,
            skill_id: parseInt(skillId, 10),
          })),
          skipDuplicates: true,
        });
      }
    }

    return redirectAfterPost('/profile?success=updated', request);

  } catch (error) {
    console.error('Update profile error:', error);
    return redirectAfterPost('/profile?error=server', request);
  }
}
