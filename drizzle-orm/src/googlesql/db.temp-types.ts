// import type { ResultSetHeader } from 'mysql2/promise';


export interface ResultSetHeader {
	constructor: {
			name: 'ResultSetHeader'
	};
	affectedRows: number;
	fieldCount: number;
	info: string;
	insertId: number;
	serverStatus: number;
	warningStatus: number;
	changedRows?: number;
}

