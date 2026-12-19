/**
 * Creates configured hot and archive databases when they do not exist.
 * Connects to PostgreSQL's maintenance database (`postgres`) using each
 * shard's configured credentials. The role must have CREATEDB privilege.
 *
 *   npx tsx scripts/create-databases.ts
 */
import {Client} from "pg";
import {env, ShardConfig} from "../src/lib/config/env";

function quoteIdentifier(value: string): string {
    return `"${value.replace(/"/g, '""')}"`;
}

async function ensureDatabase(region: string, cluster: "hot" | "archive", shard: ShardConfig) {
    const client = new Client({
        host: shard.host,
        port: shard.port,
        user: shard.username,
        password: shard.password,
        database: "postgres",
    });

    await client.connect();
    try {
        const result = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [shard.name]);
        if (result.rowCount) {
            console.log(`[${cluster}/${region}] database ${shard.name} already exists`);
            return;
        }
        await client.query(`CREATE DATABASE ${quoteIdentifier(shard.name)}`);
        console.log(`[${cluster}/${region}] created database ${shard.name}`);
    } finally {
        await client.end();
    }
}

async function main() {
    for (const region of env.regions) {
        await ensureDatabase(region, "hot", env.hotShards[region]);
        await ensureDatabase(region, "archive", env.archiveShards[region]);
    }
}

main().catch((error: unknown) => {
    console.error("Database provisioning failed:", error);
    process.exitCode = 1;
});
