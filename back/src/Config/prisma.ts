import 'dotenv/config';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const connectionString = `${process.env.DATABASE_URL}`;

const pool = new pg.Pool({ connectionString, max: 4, connectionTimeoutMillis: 10000 });
const adapter = new PrismaPg(pool, {
    disposeExternalPool: true
});

export const prisma = new PrismaClient({ adapter });