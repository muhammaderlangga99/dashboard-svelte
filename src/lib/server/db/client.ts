import { createPool, type Pool } from 'mysql2/promise';
import { dbConfig } from './config';

let pool: Pool | null = null;

export function getDbPool(): Pool {
	if (!pool) {
		pool = createPool({
			host: dbConfig.host,
			port: dbConfig.port,
			user: dbConfig.user,
			password: dbConfig.password,
			database: dbConfig.database,
			waitForConnections: true,
			connectionLimit: 10,
			queueLimit: 0
		});
	}

	return pool;
}

export async function pingDb(): Promise<void> {
	const db = getDbPool();
	const connection = await db.getConnection();
	try {
		await connection.ping();
	} finally {
		connection.release();
	}
}
