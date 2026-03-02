import { env } from '$env/dynamic/private';

function toPositiveInt(value: string | undefined, fallback: number): number {
	const parsed = Number(value);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export const cacheConfig = {
	redisUrl: (env.REDIS_URL ?? '').trim(),
	usersListTtlSeconds: toPositiveInt(env.CACHE_USERS_LIST_TTL, 60)
};

