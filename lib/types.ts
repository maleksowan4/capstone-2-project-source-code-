import { Prisma } from '@prisma/client';

/**
 * Common Prisma model types with relations
 */

export type UserWithRelations = Prisma.UserGetPayload<{
  include: {
    skills: { include: { skill: true } },
    events: true,
    applications: true,
  }
}>;

export type EventWithOrg = Prisma.EventGetPayload<{
  include: {
    org: true,
    _count: { select: { applications: true } },
    applications: { select: { id: true } } // to check if applied
  }
}>;

export type ApplicationWithEvent = Prisma.ApplicationGetPayload<{
  include: {
    event: { include: { org: true } }
  }
}>;

// Additional UI-specific fields we add during processing
export type ScoredEvent = EventWithOrg & {
  saferScore?: number;
  saferReason?: string;
  safeScore?: number;
  safeReason?: string;
  applied?: number;
  applicant_count?: number;
  org_name?: string;
  org_image?: string | null;
};
