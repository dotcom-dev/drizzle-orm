import { integer, sqliteTable, text } from '@dotcom-dev/drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
	id: integer('id').primaryKey().notNull(),
	name: text('name').notNull(),
});
