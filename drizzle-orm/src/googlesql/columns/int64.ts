import type { ColumnBuilderBaseConfig, ColumnBuilderRuntimeConfig, MakeColumnConfig } from '~/column-builder.ts';
import type { ColumnBaseConfig } from '~/column.ts';
import { entityKind } from '~/entity.ts';
import type { AnyGoogleSqlTable } from '~/googlesql/table.ts';
import { GoogleSqlColumn, GoogleSqlColumnBuilder } from './common.ts';
import { getColumnNameAndConfig } from '~/utils.ts';

export type GoogleSqlInt64NumberBuilderInitial<TName extends string> = GoogleSqlInt64NumberBuilder<{
	name: TName;
	dataType: 'number';
	columnType: 'GoogleSqlInt64Number';
	data: number;
	driverParam: string;
	enumValues: undefined;
}>;

export class GoogleSqlInt64NumberBuilder<T extends ColumnBuilderBaseConfig<'number', 'GoogleSqlInt64Number'>>
	extends GoogleSqlColumnBuilder<T>
{
	static override readonly [entityKind]: string = 'GoogleSqlInt64NumberBuilder';

	constructor(name: T['name']) {
		super(name, 'number', 'GoogleSqlInt64Number');
	}

	/** @internal */
	override build<TTableName extends string>(
		table: AnyGoogleSqlTable<{ name: TTableName }>,
	): GoogleSqlInt64Number<MakeColumnConfig<T, TTableName>> {
		return new GoogleSqlInt64Number<MakeColumnConfig<T, TTableName>>(
			table,
			this.config as ColumnBuilderRuntimeConfig<any, any>,
		);
	}
}

export class GoogleSqlInt64Number<T extends ColumnBaseConfig<'number', 'GoogleSqlInt64Number'>>
	extends GoogleSqlColumn<T>
{
	static override readonly [entityKind]: string = 'GoogleSqlInt64Number';

	getSQLType(): string {
		return 'int64';
	}

	// eslint-disable-next-line unicorn/prefer-native-coercion-functions
	override mapFromDriverValue(value: string): number {
		return Number(value);
	}
}

export type GoogleSqlInt64BigIntBuilderInitial<TName extends string> = GoogleSqlInt64BigIntBuilder<{
	name: TName;
	dataType: 'bigint';
	columnType: 'GoogleSqlInt64BigInt';
	data: bigint;
	driverParam: string;
	enumValues: undefined;
}>;

export class GoogleSqlInt64BigIntBuilder<T extends ColumnBuilderBaseConfig<'bigint', 'GoogleSqlInt64BigInt'>>
	extends GoogleSqlColumnBuilder<T>
{
	static override readonly [entityKind]: string = 'GoogleSqlInt64BigIntBuilder';

	constructor(name: T['name']) {
		super(name, 'bigint', 'GoogleSqlInt64BigInt');
	}

	/** @internal */
	override build<TTableName extends string>(
		table: AnyGoogleSqlTable<{ name: TTableName }>,
	): GoogleSqlInt64BigInt<MakeColumnConfig<T, TTableName>> {
		return new GoogleSqlInt64BigInt<MakeColumnConfig<T, TTableName>>(
			table,
			this.config as ColumnBuilderRuntimeConfig<any, any>,
		);
	}
}

export class GoogleSqlInt64BigInt<T extends ColumnBaseConfig<'bigint', 'GoogleSqlInt64BigInt'>>
	extends GoogleSqlColumn<T, { unsigned: boolean }>
{
	static override readonly [entityKind]: string = 'GoogleSqlInt64BigInt';

	getSQLType(): string {
		return 'int64';
	}

	// eslint-disable-next-line unicorn/prefer-native-coercion-functions
	override mapFromDriverValue(value: string): bigint {
		return BigInt(value);
	}
}

export interface GoogleSqlInt64Config<T extends 'number' | 'bigint' = 'number' | 'bigint'> {
	mode: T;
}

export function int64<TMode extends GoogleSqlInt64Config['mode']>(
	config: GoogleSqlInt64Config<TMode>,
): TMode extends 'number' ? GoogleSqlInt64NumberBuilderInitial<''> : GoogleSqlInt64BigIntBuilderInitial<''>;
export function int64<TName extends string, TMode extends GoogleSqlInt64Config['mode']>(
	name: TName,
	config: GoogleSqlInt64Config<TMode>,
): TMode extends 'number' ? GoogleSqlInt64NumberBuilderInitial<TName> : GoogleSqlInt64BigIntBuilderInitial<TName>;
export function int64(a?: string | GoogleSqlInt64Config, b?: GoogleSqlInt64Config) {
	const { name, config } = getColumnNameAndConfig<GoogleSqlInt64Config>(a, b);
	if (config.mode === 'number') {
		return new GoogleSqlInt64NumberBuilder(name);
	}
	return new GoogleSqlInt64BigIntBuilder(name);
}
