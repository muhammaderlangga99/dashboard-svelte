import { env } from '$env/dynamic/private';

function toPort(value: string | undefined, fallback: number): number {
	const parsed = Number(value);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const dbConfig = {
	host: env.DB_HOST ?? '127.0.0.1',
	port: toPort(env.DB_PORT, 3306),
	user: env.DB_USER ?? 'root',
	password: env.DB_PASSWORD ?? '',
	database: env.DB_NAME ?? 'dashboard_svelte'
};
