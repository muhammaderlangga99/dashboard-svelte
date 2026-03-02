import { getRedisClient } from './client';
import { cacheConfig } from './config';

const USERS_LIST_KEY_PREFIX = 'cache:users:list';
const USERS_LIST_KEYS_SET = `${USERS_LIST_KEY_PREFIX}:keys`;

type UsersListCacheInput = {
	page: number;
	pageSize: number;
	query: string;
};

function normalizeQuery(value: string): string {
	return value.trim().toLowerCase();
}

function buildUsersListCacheKey(input: UsersListCacheInput): string {
	const q = encodeURIComponent(normalizeQuery(input.query));
	return `${USERS_LIST_KEY_PREFIX}:p${input.page}:s${input.pageSize}:q${q}`;
}

export async function getUsersListCache<T>(input: UsersListCacheInput): Promise<T | null> {
	const client = await getRedisClient();
	if (!client) {
		return null;
	}

	try {
		const raw = await client.get(buildUsersListCacheKey(input));
		if (!raw) {
			return null;
		}
		return JSON.parse(raw) as T;
	} catch {
		return null;
	}
}

export async function setUsersListCache<T>(input: UsersListCacheInput, value: T): Promise<void> {
	const client = await getRedisClient();
	if (!client) {
		return;
	}

	const key = buildUsersListCacheKey(input);
	const ttl = cacheConfig.usersListTtlSeconds;
	try {
		await client.setEx(key, ttl, JSON.stringify(value));
		await client.sAdd(USERS_LIST_KEYS_SET, key);
		await client.expire(USERS_LIST_KEYS_SET, Math.max(ttl * 2, 300));
	} catch {
		// Ignore cache write errors and keep request flow successful.
	}
}

export async function invalidateUsersListCache(): Promise<void> {
	const client = await getRedisClient();
	if (!client) {
		return;
	}

	try {
		const keys = await client.sMembers(USERS_LIST_KEYS_SET);
		if (keys.length === 0) {
			return;
		}

		const multi = client.multi();
		for (const key of keys) {
			multi.del(key);
		}
		multi.del(USERS_LIST_KEYS_SET);
		await multi.exec();
	} catch {
		// Ignore cache invalidation errors to avoid breaking mutations.
	}
}

