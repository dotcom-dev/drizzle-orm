import { entityKind } from '~/entity.ts';
import { GoogleSqlDatabase } from '~/googlesql/db.ts';
import { GoogleSqlDialect } from '~/googlesql/dialect.ts';
import type { Mode } from '~/googlesql/session.ts';
import type { Logger } from '~/logger.ts';
import { DefaultLogger } from '~/logger.ts';
import {
	createTableRelationsHelpers,
	extractTablesRelationalConfig,
	type RelationalSchemaConfig,
	type TablesRelationalConfig,
} from '~/relations.ts';
import { type DrizzleConfig, isConfig } from '~/utils.ts';
import { DrizzleError } from '../errors.ts';
import type { SpannerClient, SpannerPreparedQueryHKT, SpannerQueryResultHKT } from './session.ts';
import { SpannerSession } from './session.ts';

export interface GoogleSqlDriverOptions {
	logger?: Logger;
}

export class SpannerDriver {
	static readonly [entityKind]: string = 'SpannerDriver';

	constructor(
		private client: SpannerClient,
		private dialect: GoogleSqlDialect,
		private options: GoogleSqlDriverOptions = {},
	) {
	}

	createSession(
		schema: RelationalSchemaConfig<TablesRelationalConfig> | undefined,
		mode: Mode,
	): SpannerSession<Record<string, unknown>, TablesRelationalConfig> {
		return new SpannerSession(this.client, this.dialect, schema, { logger: this.options.logger, mode });
	}
}

export { GoogleSqlDatabase } from '~/googlesql/db.ts';

export class SpannerDatabase<
	TSchema extends Record<string, unknown> = Record<string, never>,
> extends GoogleSqlDatabase<SpannerQueryResultHKT, SpannerPreparedQueryHKT, TSchema> {
	static override readonly [entityKind]: string = 'SpannerDatabase';
}

export type SpannerDrizzleConfig<TSchema extends Record<string, unknown> = Record<string, never>> =
	& Omit<DrizzleConfig<TSchema>, 'schema'>
	& ({ schema: TSchema; mode: Mode } | { schema?: undefined; mode?: Mode });

function construct<
	TSchema extends Record<string, unknown> = Record<string, never>,
	TClient extends SpannerClient = SpannerClient,
>(
	client: TClient,
	config: SpannerDrizzleConfig<TSchema> = {},
): SpannerDatabase<TSchema> & {
	$client: TClient;
} {
	const dialect = new GoogleSqlDialect({ casing: config.casing });
	let logger;
	if (config.logger === true) {
		logger = new DefaultLogger();
	} else if (config.logger !== false) {
		logger = config.logger;
	}

	let schema: RelationalSchemaConfig<TablesRelationalConfig> | undefined;
	if (config.schema) {
		if (config.mode === undefined) {
			// TODO: SPANNER - remove "mode" from the schema config
			throw new DrizzleError({
				message:
					'You need to specify "mode": "default" when providing a schema. Read more: https://orm.drizzle.team/docs/rqb#modes',
			});
		}

		const tablesConfig = extractTablesRelationalConfig(
			config.schema,
			createTableRelationsHelpers,
		);
		schema = {
			fullSchema: config.schema,
			schema: tablesConfig.tables,
			tableNamesMap: tablesConfig.tableNamesMap,
		};
	}

	const mode = config.mode ?? 'default';

	const driver = new SpannerDriver(client, dialect, { logger });
	const session = driver.createSession(schema, mode);
	const db = new SpannerDatabase(dialect, session, schema as any, mode) as SpannerDatabase<TSchema>;
	(<any> db).$client = client;

	return db as any;
}

export function drizzle<
	TSchema extends Record<string, unknown> = Record<string, never>,
	TClient extends SpannerClient = SpannerClient,
>(
	...params: [
		TClient
	] | [
		TClient,
		SpannerDrizzleConfig<TSchema>,
	] | [
		(
			& SpannerDrizzleConfig<TSchema>
			& {
				client: TClient;
			}
		),
	]
): SpannerDatabase<TSchema> & {
	$client: TClient;
} {
	if (isConfig(params[0])) {
		const { client, ...drizzleConfig } = params[0] as
			& { client: TClient }
			& SpannerDrizzleConfig<TSchema>;

		return construct(client, drizzleConfig) as any;
	}

	return construct(params[0] as TClient, params[1] ?? undefined);
}

export namespace drizzle {
	export function mock<TSchema extends Record<string, unknown> = Record<string, never>>(
		config?: SpannerDrizzleConfig<TSchema>,
	): SpannerDatabase<TSchema> & {
		$client: '$client is not available on drizzle.mock()';
	} {
		return construct({} as any, config) as any;
	}
}
