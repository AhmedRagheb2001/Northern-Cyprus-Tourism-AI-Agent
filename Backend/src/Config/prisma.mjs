import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { env } from "./env.mjs";

// One shared client for the whole app.
export const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: env.databaseUrl })
});
