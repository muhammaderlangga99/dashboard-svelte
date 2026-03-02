import { createClient } from 'redis';
import { cacheConfig } from './config';

type AppRedisClient = ReturnType<typeof createClient>;

let client: AppRedisClient | null = null;
let connectPromise: Promise<AppRedisClient | null> | null = null;
let nextRetryAt = 0;
const RETRY_COOLDOWN_MS = 30_000;

async function connectClient(): Promise<AppRedisClient | null> {
	if (!cacheConfig.redisUrl) {
		return null;
	}

	if (Date.now() < nextRetryAt) {
		return null;
	}

	const nextClient = createClient({ url: cacheConfig.redisUrl });
	nextClient.on('error', () => {
		// Keep requests resilient when Redis is unavailable.
	});
	nextClient.on('end', () => {
		if (client === nextClient) {
			client = null;
		}
	});

	try {
		await nextClient.connect();
		client = nextClient;
		nextRetryAt = 0;
		return nextClient;
	} catch {
		nextRetryAt = Date.now() + RETRY_COOLDOWN_MS;
		try {
			nextClient.destroy();
		} catch {
			// Ignore cleanup errors.
		}
		return null;
	}
}

export async function getRedisClient(): Promise<AppRedisClient | null> {
	if (client?.isOpen) {
		return client;
	}

	if (connectPromise) {
		return connectPromise;
	}

	connectPromise = connectClient();
	const connected = await connectPromise;
	connectPromise = null;
	return connected;
}
