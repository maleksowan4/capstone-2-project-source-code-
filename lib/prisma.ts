import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

// Parse the DATABASE_URL
const url = new URL(process.env.DATABASE_URL!);
const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: parseInt(url.port || '3306', 10),
  user: url.username,
  password: url.password,
  database: url.pathname.substring(1),
});

// Singleton pattern — prevents creating a new PrismaClient on every
// hot-module reload during development (same idea as the old mysql2 pool).
declare global {
  // eslint-disable-next-line no-var
  var _prisma: PrismaClient | undefined;
}

// In Prisma v7, provide the adapter to the constructor
const prisma =
  global._prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  global._prisma = prisma;
}

export default prisma;
