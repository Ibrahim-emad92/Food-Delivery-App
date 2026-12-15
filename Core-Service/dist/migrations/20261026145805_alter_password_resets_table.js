export async function up(knex) {
    await knex.schema.alterTable("password_resets", (table) => {
        table.timestamp("consumed_at").nullable().alter();
    });
}
export async function down(knex) {
    await knex.schema.alterTable("password_resets", (table) => {
        table.timestamp("consumed_at").notNullable().alter();
    });
}
