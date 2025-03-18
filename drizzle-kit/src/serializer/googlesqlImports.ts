import { is } from '@dotcom-dev/drizzle-orm';
import { AnyGoogleSqlTable, GoogleSqlTable, GoogleSqlView } from '@dotcom-dev/drizzle-orm/googlesql';
import { safeRegister } from '../cli/commands/utils';

export const prepareFromExports = (exports: Record<string, unknown>) => {
	const tables: AnyGoogleSqlTable[] = [];
	const views: GoogleSqlView[] = [];

	const i0values = Object.values(exports);
	i0values.forEach((t) => {
		if (is(t, GoogleSqlTable)) {
			tables.push(t);
		}

		if (is(t, GoogleSqlView)) {
			views.push(t);
		}
	});

	return { tables, views };
};

export const prepareFromGoogleSqlImports = async (imports: string[]) => {
	const tables: AnyGoogleSqlTable[] = [];
	const views: GoogleSqlView[] = [];

	const { unregister } = await safeRegister();
	for (let i = 0; i < imports.length; i++) {
		const it = imports[i];
		const i0: Record<string, unknown> = require(`${it}`);
		const prepared = prepareFromExports(i0);

		tables.push(...prepared.tables);
		views.push(...prepared.views);
	}
	unregister();
	return { tables: Array.from(new Set(tables)), views };
};
