import { json } from '@sveltejs/kit';
import { dbConfig } from '$lib/server/db/config';
import { pingDb } from '$lib/server/db/client';

export async function GET() {
	try {
		await pingDb();
		return json({
			ok: true,
			database: dbConfig.database,
			host: dbConfig.host,
			port: dbConfig.port
		});
	} catch (error) {
		return json(
			{
				ok: false,
				error: error instanceof Error ? error.message : 'Unknown database error'
			},
			{ status: 500 }
		);
	}
}
