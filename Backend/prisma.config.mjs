import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations"
    },
    datasource: {
        // Used by the Prisma CLI (migrations). Neon needs the direct
        // connection here, not the pooled one.
        url: process.env.DIRECT_URL
    }
});
