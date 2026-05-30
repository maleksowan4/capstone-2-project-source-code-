require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

const url = new URL(process.env.DATABASE_URL);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: parseInt(url.port || '3306', 10),
  user: url.username,
  password: url.password,
  database: url.pathname.substring(1),
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const orgEmail = 'org@gmail.com';
  const orgPassword = 'org';

  console.log('Clearing existing event-related records...');
  await prisma.eventRating.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.application.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.message.deleteMany();
  await prisma.eventSkill.deleteMany();
  await prisma.event.deleteMany();

  console.log('Removing existing org user if present...');
  await prisma.user.deleteMany({ where: { email: orgEmail } });

  const hashedPassword = await bcrypt.hash(orgPassword, 10);
  const org = await prisma.user.create({
    data: {
      name: 'VoluNet Jordan Org',
      email: orgEmail,
      password: hashedPassword,
      role: 'organization',
      bio: 'Jordan-based volunteer organization focused on community, environment, education, and health initiatives.',
      location: 'Amman',
    },
  });

  const skillNames = [
    'Environmental Cleanup',
    'Community Outreach',
    'Teaching',
    'Event Coordination',
    'Digital Support',
    'Fundraising',
    'Medical Assistance',
    'Logistics',
    'Hospitality',
    'Communication',
    'Youth Mentoring',
    'Data Entry',
    'Food Service',
    'Project Planning',
    'Public Awareness',
  ];

  const CATEGORY_MAP = {
    Environment: 'Environment & Nature',
    Education: 'Education & Teaching',
    Health: 'Healthcare & Medical',
    Community: 'Community Development',
    Technology: 'Technology & IT',
    Sports: 'Sports & Recreation',
  };

  await prisma.skill.createMany({
    data: skillNames.map((skill_name) => ({ skill_name })),
    skipDuplicates: true,
  });

  const skills = await prisma.skill.findMany({ where: { skill_name: { in: skillNames } } });
  const skillMap = Object.fromEntries(skills.map((skill) => [skill.skill_name, skill.id]));

  const events = [
    {
      title: 'Aqaba Beach Cleanup',
      description: 'Join local volunteers to remove trash from Aqaba coastline and protect marine life.',
      category: 'Environment',
      banner_image: '/images/beach_cleanup_hero.png',
      event_date: new Date('2026-06-12T08:00:00Z'),
      end_date: new Date('2026-06-12T12:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 25,
      skills: ['Environmental Cleanup', 'Logistics', 'Public Awareness'],
    },
    {
      title: 'Aqaba Coral Reef Education Day',
      description: 'Help host a marine awareness workshop for students visiting the Aqaba Marine Park.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-06-18T09:00:00Z'),
      end_date: new Date('2026-06-18T13:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 15,
      skills: ['Teaching', 'Communication', 'Community Outreach'],
    },
    {
      title: 'Amman Urban Garden Planting',
      description: 'Plant native shrubs and flowers in a new community garden in West Amman.',
      category: 'Environment',
      banner_image: '/images/nature.png',
      event_date: new Date('2026-06-22T07:30:00Z'),
      end_date: new Date('2026-06-22T11:30:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 20,
      skills: ['Environmental Cleanup', 'Event Coordination', 'Logistics'],
    },
    {
      title: 'Amman Community Health Fair',
      description: 'Support registration and outreach at a neighborhood health fair in East Amman.',
      category: 'Health',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-07-02T10:00:00Z'),
      end_date: new Date('2026-07-02T14:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 18,
      skills: ['Hospitality', 'Communication', 'Medical Assistance'],
    },
    {
      title: 'Zarqa School Supplies Distribution',
      description: 'Distribute school bags and supplies to families in Zarqa ahead of the new term.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-07-08T09:00:00Z'),
      end_date: new Date('2026-07-08T13:00:00Z'),
      duration_hours: 4,
      location: 'Zarqa',
      required_volunteers: 22,
      skills: ['Logistics', 'Community Outreach', 'Food Service'],
    },
    {
      title: 'Irbid Park Tree Planting',
      description: 'Help plant trees and improve shade coverage at the Irbid public park.',
      category: 'Environment',
      banner_image: '/images/nature.png',
      event_date: new Date('2026-07-14T08:30:00Z'),
      end_date: new Date('2026-07-14T12:30:00Z'),
      duration_hours: 4,
      location: 'Irbid',
      required_volunteers: 20,
      skills: ['Environmental Cleanup', 'Project Planning', 'Public Awareness'],
    },
    {
      title: 'Amman Women’s Literacy Workshop',
      description: 'Facilitate conversational Arabic and literacy support for women in Amman.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-07-20T10:00:00Z'),
      end_date: new Date('2026-07-20T14:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 14,
      skills: ['Teaching', 'Communication', 'Community Outreach'],
    },
    {
      title: 'Aqaba Youth Sports Day',
      description: 'Organize games, registration, and volunteer coordination for a youth sports event.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-07-24T09:30:00Z'),
      end_date: new Date('2026-07-24T13:30:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 16,
      skills: ['Event Coordination', 'Hospitality', 'Youth Mentoring'],
    },
    {
      title: 'Zarqa Water Safety Awareness',
      description: 'Lead a public awareness campaign on water safety and hygiene in Zarqa.',
      category: 'Health',
      banner_image: '/images/community.png',
      event_date: new Date('2026-07-28T10:00:00Z'),
      end_date: new Date('2026-07-28T13:00:00Z'),
      duration_hours: 3,
      location: 'Zarqa',
      required_volunteers: 12,
      skills: ['Public Awareness', 'Communication', 'Community Outreach'],
    },
    {
      title: 'Irbid College Tech Support Day',
      description: 'Provide basic digital support and training to college students in Irbid.',
      category: 'Technology',
      banner_image: '/images/tech.png',
      event_date: new Date('2026-08-03T09:30:00Z'),
      end_date: new Date('2026-08-03T12:30:00Z'),
      duration_hours: 3,
      location: 'Irbid',
      required_volunteers: 10,
      skills: ['Digital Support', 'Teaching', 'Communication'],
    },
    {
      title: 'Amman Heritage Park Cleanup',
      description: 'Collect waste and restore walkways at a heritage park in central Amman.',
      category: 'Environment',
      banner_image: '/images/nature.png',
      event_date: new Date('2026-08-09T08:00:00Z'),
      end_date: new Date('2026-08-09T12:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 18,
      skills: ['Environmental Cleanup', 'Logistics', 'Public Awareness'],
    },
    {
      title: 'Aqaba Community Food Drive',
      description: 'Collect, package, and distribute food donations to families in Aqaba.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-08-15T09:00:00Z'),
      end_date: new Date('2026-08-15T13:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 20,
      skills: ['Food Service', 'Logistics', 'Hospitality'],
    },
    {
      title: 'Zarqa Clinic Volunteer Support',
      description: 'Assist at a clinic reception desk and help patients navigate services.',
      category: 'Health',
      banner_image: '/images/community.png',
      event_date: new Date('2026-08-21T10:00:00Z'),
      end_date: new Date('2026-08-21T14:00:00Z'),
      duration_hours: 4,
      location: 'Zarqa',
      required_volunteers: 15,
      skills: ['Hospitality', 'Communication', 'Medical Assistance'],
    },
    {
      title: 'Irbid Flood Relief Logistics',
      description: 'Support logistics and supply distribution for a local flood relief effort.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-08-27T08:30:00Z'),
      end_date: new Date('2026-08-27T12:30:00Z'),
      duration_hours: 4,
      location: 'Irbid',
      required_volunteers: 18,
      skills: ['Logistics', 'Communication', 'Community Outreach'],
    },
    {
      title: 'Amman Women’s Career Mentoring',
      description: 'Mentor young women in Amman on career planning and job search skills.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-09-02T10:00:00Z'),
      end_date: new Date('2026-09-02T14:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 14,
      skills: ['Youth Mentoring', 'Communication', 'Event Coordination'],
    },
    {
      title: 'Aqaba Coastal Wildlife Awareness',
      description: 'Host beach education booths to raise awareness about coastal wildlife protection.',
      category: 'Environment',
      banner_image: '/images/beach_cleanup_hero.png',
      event_date: new Date('2026-09-08T09:00:00Z'),
      end_date: new Date('2026-09-08T12:00:00Z'),
      duration_hours: 3,
      location: 'Aqaba',
      required_volunteers: 12,
      skills: ['Public Awareness', 'Communication', 'Community Outreach'],
    },
    {
      title: 'Zarqa Youth Coding Workshop',
      description: 'Help teach basic coding and digital skills to youth in Zarqa.',
      category: 'Technology',
      banner_image: '/images/tech.png',
      event_date: new Date('2026-09-12T10:00:00Z'),
      end_date: new Date('2026-09-12T14:00:00Z'),
      duration_hours: 4,
      location: 'Zarqa',
      required_volunteers: 16,
      skills: ['Digital Support', 'Teaching', 'Communication'],
    },
    {
      title: 'Irbid Community Market Support',
      description: 'Staff a community market table and help vendors connect with customers.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-09-18T09:00:00Z'),
      end_date: new Date('2026-09-18T13:00:00Z'),
      duration_hours: 4,
      location: 'Irbid',
      required_volunteers: 14,
      skills: ['Hospitality', 'Event Coordination', 'Communication'],
    },
    {
      title: 'Amman School Garden Launch',
      description: 'Help build and plant a new garden at a local school in Amman.',
      category: 'Environment',
      banner_image: '/images/nature.png',
      event_date: new Date('2026-09-24T08:00:00Z'),
      end_date: new Date('2026-09-24T12:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 18,
      skills: ['Environmental Cleanup', 'Project Planning', 'Youth Mentoring'],
    },
    {
      title: 'Aqaba Family Support Clinic',
      description: 'Assist with patient intake and family support services at a mobile clinic.',
      category: 'Health',
      banner_image: '/images/community.png',
      event_date: new Date('2026-10-01T09:00:00Z'),
      end_date: new Date('2026-10-01T13:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 16,
      skills: ['Hospitality', 'Medical Assistance', 'Communication'],
    },
    {
      title: 'Zarqa Public Library Setup',
      description: 'Organize bookshelves and support library services in Zarqa public library.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-10-07T10:00:00Z'),
      end_date: new Date('2026-10-07T13:00:00Z'),
      duration_hours: 3,
      location: 'Zarqa',
      required_volunteers: 12,
      skills: ['Logistics', 'Data Entry', 'Community Outreach'],
    },
    {
      title: 'Irbid Food Bank Coordination',
      description: 'Help sort donations and manage pickups for the Irbid food bank.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-10-13T09:00:00Z'),
      end_date: new Date('2026-10-13T13:00:00Z'),
      duration_hours: 4,
      location: 'Irbid',
      required_volunteers: 20,
      skills: ['Food Service', 'Logistics', 'Hospitality'],
    },
    {
      title: 'Amman Awareness Campaign Planning',
      description: 'Plan a citywide awareness campaign for recycling and waste reduction.',
      category: 'Environment',
      banner_image: '/images/community.png',
      event_date: new Date('2026-10-19T11:00:00Z'),
      end_date: new Date('2026-10-19T14:00:00Z'),
      duration_hours: 3,
      location: 'Amman',
      required_volunteers: 12,
      skills: ['Project Planning', 'Public Awareness', 'Communication'],
    },
    {
      title: 'Aqaba Hospitality Support Day',
      description: 'Support event hospitality and volunteer coordination for a visitor program.',
      category: 'Community',
      banner_image: '/images/volunteering_need.png',
      event_date: new Date('2026-10-25T10:00:00Z'),
      end_date: new Date('2026-10-25T14:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 14,
      skills: ['Hospitality', 'Communication', 'Event Coordination'],
    },
    {
      title: 'Zarqa Health Awareness Workshop',
      description: 'Help deliver workshops on healthy living and prevention strategies.',
      category: 'Health',
      banner_image: '/images/community.png',
      event_date: new Date('2026-11-01T10:00:00Z'),
      end_date: new Date('2026-11-01T13:00:00Z'),
      duration_hours: 3,
      location: 'Zarqa',
      required_volunteers: 13,
      skills: ['Public Awareness', 'Communication', 'Medical Assistance'],
    },
    {
      title: 'Irbid Youth Career Fair',
      description: 'Help run registration and employer booths for a youth career fair.',
      category: 'Education',
      banner_image: '/images/community.png',
      event_date: new Date('2026-11-07T09:00:00Z'),
      end_date: new Date('2026-11-07T13:00:00Z'),
      duration_hours: 4,
      location: 'Irbid',
      required_volunteers: 16,
      skills: ['Event Coordination', 'Communication', 'Youth Mentoring'],
    },
    {
      title: 'Amman Road Safety Campaign',
      description: 'Distribute educational materials and help safety volunteers on a road campaign.',
      category: 'Community',
      banner_image: '/images/community.png',
      event_date: new Date('2026-11-13T10:00:00Z'),
      end_date: new Date('2026-11-13T14:00:00Z'),
      duration_hours: 4,
      location: 'Amman',
      required_volunteers: 18,
      skills: ['Public Awareness', 'Communication', 'Logistics'],
    },
    {
      title: 'Aqaba School Computer Lab Setup',
      description: 'Help install and configure computers for a school lab in Aqaba.',
      category: 'Technology',
      banner_image: '/images/tech.png',
      event_date: new Date('2026-11-19T09:00:00Z'),
      end_date: new Date('2026-11-19T13:00:00Z'),
      duration_hours: 4,
      location: 'Aqaba',
      required_volunteers: 12,
      skills: ['Digital Support', 'Logistics', 'Teaching'],
    },
    {
      title: 'Zarqa Family Wellness Day',
      description: 'Help coordinate family wellness activities and volunteer stations.',
      category: 'Health',
      banner_image: '/images/community.png',
      event_date: new Date('2026-11-25T09:30:00Z'),
      end_date: new Date('2026-11-25T13:30:00Z'),
      duration_hours: 4,
      location: 'Zarqa',
      required_volunteers: 16,
      skills: ['Hospitality', 'Communication', 'Event Coordination'],
    },
    {
      title: 'Irbid Environmental Film Screening',
      description: 'Host a film night highlighting local environmental challenges and solutions.',
      category: 'Environment',
      banner_image: '/images/community.png',
      event_date: new Date('2026-12-01T18:00:00Z'),
      end_date: new Date('2026-12-01T21:00:00Z'),
      duration_hours: 3,
      location: 'Irbid',
      required_volunteers: 14,
      skills: ['Event Coordination', 'Public Awareness', 'Communication'],
    },
  ];

  console.log(`Creating ${events.length} events for org ${orgEmail}...`);

  for (const event of events) {
    const eventSkills = event.skills.map((name) => ({
      weight: 1,
      skill: { connect: { skill_name: name } },
    }));

    const normalizedCategory = CATEGORY_MAP[event.category] ?? event.category;

    await prisma.event.create({
      data: {
        org_id: org.id,
        title: event.title,
        description: event.description,
        category: normalizedCategory,
        banner_image: event.banner_image,
        event_date: event.event_date,
        end_date: event.end_date,
        duration_hours: event.duration_hours,
        location: event.location,
        required_volunteers: event.required_volunteers,
        skills: {
          create: eventSkills,
        },
      },
    });
  }

  const count = await prisma.event.count();
  console.log(`Seed complete. ${count} events now exist in the database.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
