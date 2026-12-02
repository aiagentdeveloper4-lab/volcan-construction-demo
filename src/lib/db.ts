import { PrismaClient } from '@prisma/client';
const globalDb = globalThis as unknown as { constructionDb?: PrismaClient };
export const db = globalDb.constructionDb ?? new PrismaClient();
if(process.env.NODE_ENV !== 'production') globalDb.constructionDb = db;
