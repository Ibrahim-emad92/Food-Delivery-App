import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.alterTable("password_resets", (table) => {
    table.timestamp("consumed_at").nullable().alter();
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.alterTable("password_resets", (table) => {
    table.timestamp("consumed_at").notNullable().alter();
  });
}