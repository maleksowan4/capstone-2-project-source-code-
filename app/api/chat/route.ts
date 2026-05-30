import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import prisma from '@/lib/prisma';
import { getSession } from '@/lib/session';

type ChatMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
};

type OpenEvent = {
  id: number;
  title: string;
  description: string;
  category: string | null;
  location: string | null;
  event_date: Date;
  required_volunteers: number | null;
};

function getEventActions(events: OpenEvent[]) {
  return events.slice(0, 5).map((event) => ({
    id: event.id,
    title: event.title,
  }));
}

function jsonAssistant(content: string, status = 200, actions: ReturnType<typeof getEventActions> = []) {
  return NextResponse.json(
    {
      message: {
        role: 'assistant',
        content,
        actions,
      },
    },
    { status }
  );
}

function cleanMessages(messages: unknown): ChatMessage[] {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter((message): message is ChatMessage => {
      if (!message || typeof message !== 'object') return false;
      const candidate = message as Partial<ChatMessage>;
      return (
        typeof candidate.content === 'string' &&
        typeof candidate.role === 'string' &&
        ['user', 'assistant', 'system'].includes(candidate.role)
      );
    })
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 2000),
    }))
    .slice(-12);
}

function buildLocalReply(
  session: { name: string; role: string },
  events: OpenEvent[],
  messages: ChatMessage[]
) {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || '';
  const topEvents = events.slice(0, 5);

  if (lastMessage.includes('safer') || lastMessage.includes('s.a.f')) {
    return `S.A.F.E.R matching compares you with events using Skills, Availability, Flexibility/interests, Environment/location, and Reliability.

To see your best matches: open Volunteer Dashboard, check the recommended events section, then open an event card to view the match score and reasons.`;
  }

  if (lastMessage.includes('manage') || lastMessage.includes('create event')) {
    return `For event management, log in as an organization and open Organization Dashboard.

From there you can create events, view applications, approve or reject volunteers, mark attendance, complete events, and give volunteer feedback.`;
  }

  if (topEvents.length === 0) {
    return `Hi ${session.name}, there are no open volunteering opportunities listed right now.

You can check again from Volunteer Dashboard, update your profile skills/interests, or ask an organization user to publish new events.`;
  }

  const intro =
    lastMessage.includes('best') || lastMessage.includes('opportunit')
      ? 'Here are open opportunities you can consider right now:'
      : `Hi ${session.name}, I can help with current opportunities. Here are some open events:`;

  const eventLines = topEvents
    .map((event) => {
      const date = new Date(event.event_date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const location = event.location || 'TBA';
      const category = event.category || 'General';

      return `- ${event.title} (${category}) in ${location} on ${date}. Event ID: ${event.id}`;
    })
    .join('\n');

  return `${intro}

${eventLines}

To apply: open Volunteer Dashboard, click View event for the event you like, then click Apply. Track the result from My Applications.`;
}

export async function POST(request: Request) {
  let safeMessages: ChatMessage[] = [];
  let openEvents: OpenEvent[] = [];
  let session: Awaited<ReturnType<typeof getSession>> = null;

  try {
    session = await getSession();
    if (!session) {
      return jsonAssistant('Please log in again before using the VoluNet Assistant.', 401);
    }

    const body = await request.json().catch(() => null);
    safeMessages = cleanMessages(body?.messages);

    if (safeMessages.length === 0) {
      return jsonAssistant('I could not read that message. Please try sending it again.', 400);
    }

    openEvents = await prisma.event.findMany({
      where: { status: 'open' },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        location: true,
        event_date: true,
        required_volunteers: true,
      },
      orderBy: { event_date: 'asc' },
      take: 10,
    });

    const eventsContext = openEvents
      .map((event) => {
        const location = event.location || 'TBA';
        const category = event.category || 'General';
        const date = new Date(event.event_date).toLocaleDateString();

        return `- "${event.title}" in ${location} on ${date} (${category}). Description: ${event.description}`;
      })
      .join('\n');

    const systemPrompt = `You are the VoluNet Platform Assistant, a practical in-product AI co-pilot for volunteers using the VoluNet web app.
You are interacting with ${session.name}, who is logged in as a ${session.role}.

Here is the real-time context of open volunteering opportunities in Jordan on our platform:
${eventsContext || 'No active open events are currently listed.'}

Behavior rules:
- Always give clear, step-by-step, in-app instructions that a volunteer can follow in the UI.
- When describing how to find or apply to an event, reference exact UI elements and pages.
- When listing recommended events, include the Event ID in the exact format 'Event ID: 123' on each event line.
- If the user asks to apply to an event, provide the exact in-app steps and include the Event ID as part of the response.
- Explain S.A.F.E.R only when requested and keep it concise. S.A.F.E.R = Skills, Availability, Flexibility/interests, Environment/location, Reliability.
- Respond professionally and concisely.`;

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey || apiKey === 'your_openai_api_key_here') {
      return jsonAssistant(buildLocalReply(session, openEvents, safeMessages), 200, getEventActions(openEvents));
    }

    const openai = new OpenAI({
      apiKey,
      maxRetries: 0,
      timeout: 8000,
    });
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'system', content: systemPrompt }, ...safeMessages],
      temperature: 0.7,
    });

    const reply = response.choices[0]?.message?.content;
    return jsonAssistant(
      reply || buildLocalReply(session, openEvents, safeMessages),
      200,
      getEventActions(openEvents)
    );
  } catch (error) {
    console.error('AI Chat Error:', error);

    if (session) {
      return jsonAssistant(buildLocalReply(session, openEvents, safeMessages), 200, getEventActions(openEvents));
    }

    return jsonAssistant('Sorry, the assistant service had a problem. Please refresh the page and try again.');
  }
}
