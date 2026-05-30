import prisma from './prisma';

/**
 * SAFER Matching Engine
 * --------------------
 * Calculates a "Match Score" between a Volunteer and an Event.
 */

type MatchableEvent = {
  id: number;
  event_date: Date;
  category: string | null;
  location: string | null;
};

type VolunteerMatchProfile = {
  skillIds: number[];
  days: string[];
  interests: string[];
  location: string | null;
};

type ScoredEvent = {
  saferScore: number;
  safeScore: number;
  saferReason: string;
  safeReason: string;
};

// Weight constants for easy adjustment of S.A.F.E. Match engine
const WEIGHTS = {
  SKILLS: 0.35,       // S - Skills (35%)
  AVAILABILITY: 0.25,  // A - Availability (25%)
  FOCUS_AREA: 0.20,    // F - Focus Area (Interests) (20%)
  LOCATION: 0.20,      // E - Environmental Proximity / Location Match (20%)
};

/**
 * Calculates match scores for a batch of events for one volunteer.
 * Uses the S.A.F.E. Match (Skills, Availability, Focus Area, Environmental Proximity)
 */
export async function getVolunteerMatchProfile(volunteerId: number): Promise<VolunteerMatchProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: volunteerId },
    select: {
      availability_days: true,
      interests: true,
      location: true,
      skills: { select: { skill_id: true } },
    },
  });

  if (!user) return null;

  return {
    skillIds: user.skills.map((s) => s.skill_id),
    days: parseAvailability(user.availability_days),
    interests: parseInterests(user.interests),
    location: user.location,
  };
}

export async function calculateMatchScoresBatch<T extends MatchableEvent>(volunteerId: number, events: T[]): Promise<Array<T & ScoredEvent>> {
  const profile = await getVolunteerMatchProfile(volunteerId);
  return calculateMatchScoresWithProfile(profile, events);
}

export async function calculateMatchScoresWithProfile<T extends MatchableEvent>(
  profile: VolunteerMatchProfile | null,
  events: T[]
): Promise<Array<T & ScoredEvent>> {
  if (!profile) {
    return events.map((event) => ({
      ...event,
      saferScore: 0,
      safeScore: 0,
      saferReason: '',
      safeReason: '',
    }));
  }

  const skillsMap = await getEventSkillsMap(events.map(e => e.id));

  return events.map((event) => {
    const skillScore = calculateSkillScore(skillsMap[event.id] ?? [], profile.skillIds);
    const availabilityScore = checkAvailability(event.event_date, profile.days);
    const focusAreaScore = checkFocusAreaMatch(event.category, profile.interests);
    const locationScore = calculateLocationScore(profile.location, event.location);

    let finalScore =
      skillScore * WEIGHTS.SKILLS +
      availabilityScore * WEIGHTS.AVAILABILITY +
      focusAreaScore * WEIGHTS.FOCUS_AREA +
      locationScore * WEIGHTS.LOCATION;

    return {
      ...event,
      saferScore: Math.max(0, Math.min(100, Math.round(finalScore))),
      safeScore: Math.max(0, Math.min(100, Math.round(finalScore))),
      saferReason: '',
      safeReason: '',
    };
  });
}

// ── HELPERS ──────────────────────────────────────────────────────────────────

function parseAvailability(json: string | null): string[] {
  try {
    return JSON.parse(json || '[]');
  } catch {
    return [];
  }
}

function parseInterests(json: string | null): string[] {
  try {
    return JSON.parse(json || '[]');
  } catch {
    return [];
  }
}

export async function calculateReliabilityScore(volunteerId: number): Promise<number> {
  const avg = await prisma.feedback.aggregate({
    where: { volunteer_id: volunteerId },
    _avg: {
      rating_commitment: true,
      rating_punctuality: true,
      rating_skill: true,
      rating_teamwork: true,
      rating_impact: true,
    },
  });

  const hasFeedback = avg._avg.rating_commitment !== null;
  if (hasFeedback) {
    const a = avg._avg;
    const total = (a.rating_commitment || 0) + (a.rating_punctuality || 0) + (a.rating_skill || 0) + (a.rating_teamwork || 0) + (a.rating_impact || 0);
    return (total / 5 / 5) * 100;
  }

  // Fallback to attendance
  const attendance = await prisma.attendance.groupBy({
    by: ['status'],
    where: { user_id: volunteerId },
    _count: { status: true },
  });

  const present = attendance.find(r => r.status === 'present')?._count.status ?? 0;
  const absent = attendance.find(r => r.status === 'absent')?._count.status ?? 0;
  return (present + absent) > 0 ? (present / (present + absent)) * 100 : 100;
}

async function calculateFairnessPenalty(volunteerId: number): Promise<number> {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const count = await prisma.application.count({
    where: { user_id: volunteerId, status: 'approved', applied_at: { gte: sevenDaysAgo } },
  });
  return 15 * count;
}

async function getEventSkillsMap(eventIds: number[]) {
  if (eventIds.length === 0) return {};
  const skills = await prisma.eventSkill.findMany({
    where: { event_id: { in: eventIds } },
    select: { event_id: true, skill_id: true, weight: true },
  });

  const map: Record<number, any[]> = {};
  for (const s of skills) {
    if (!map[s.event_id]) map[s.event_id] = [];
    map[s.event_id].push(s);
  }
  return map;
}

function calculateSkillScore(eventSkills: any[], userSkillIds: number[]): number {
  if (eventSkills.length === 0) return 100;
  const totalWeight = eventSkills.reduce((sum, s) => sum + s.weight, 0);
  const matchedWeight = eventSkills.filter(s => userSkillIds.includes(s.skill_id)).reduce((sum, s) => sum + s.weight, 0);
  return (matchedWeight / totalWeight) * 100;
}

function checkAvailability(date: Date, userDays: string[]): number {
  const dayName = new Date(date).toLocaleDateString('en-US', { weekday: 'long' });
  return userDays.includes(dayName) ? 100 : 0;
}

function normalizeFocusText(value: string | null): string {
  if (!value) return '';
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function checkFocusAreaMatch(eventCategory: string | null, userInterests: string[]): number {
  if (!eventCategory) return 0;

  const eventKey = normalizeFocusText(eventCategory);
  if (!eventKey) return 0;

  return userInterests.some((interest) => {
    const interestKey = normalizeFocusText(interest);
    return interestKey === eventKey || 
           interestKey.includes(eventKey) || 
           eventKey.includes(interestKey);
  })
    ? 100
    : 0;
}

function calculateLocationScore(userLocation: string | null, eventLocation: string | null): number {
  if (!userLocation || !eventLocation) return 50;
  const uLoc = userLocation.trim().toLowerCase();
  const eLoc = eventLocation.trim().toLowerCase();
  if (uLoc === eLoc) return 100;
  return 20;
}
