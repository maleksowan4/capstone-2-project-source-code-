import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const targetId = formData.get('target_id') as string;
    
    // In a real app we'd save to DB here. For simplicity we just return success.
    return NextResponse.redirect(new URL(`/evaluation/${targetId}?success=true`, request.url));
  } catch (error) {
    return NextResponse.redirect(new URL('/org-dashboard', request.url));
  }
}
