import { createHmac, timingSafeEqual } from 'node:crypto';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';

const SESSION_COOKIE = 'session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function getSessionSecret(): string {
	const secret = env.AUTH_SECRET;
	if (!secret) {
		if (dev) {
			return 'dev-only-change-me';
		}
		throw new Error('AUTH_SECRET is required in production.');
	}

	if (!dev && secret.length < 32) {
		throw new Error('AUTH_SECRET must be at least 32 characters in production.');
	}

	return secret;
}

function sign(payload: string): string {
	return createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
}

export function createSessionToken(userId: number): string {
	const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
	const payload = `${userId}.${expiresAt}`;
	return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string): { userId: number } | null {
	const [userIdStr, expiresAtStr, signature] = token.split('.');
	if (!userIdStr || !expiresAtStr || !signature) {
		return null;
	}

	const payload = `${userIdStr}.${expiresAtStr}`;
	const expected = sign(payload);
	const expectedBuf = Buffer.from(expected);
	const signatureBuf = Buffer.from(signature);
	if (expectedBuf.length !== signatureBuf.length) {
		return null;
	}
	if (!timingSafeEqual(expectedBuf, signatureBuf)) {
		return null;
	}

	const userId = Number(userIdStr);
	const expiresAt = Number(expiresAtStr);
	if (!Number.isInteger(userId) || !Number.isFinite(expiresAt)) {
		return null;
	}

	if (Date.now() > expiresAt) {
		return null;
	}

	return { userId };
}

export const sessionCookieName = SESSION_COOKIE;

export const sessionCookieOptions = {
	path: '/',
	httpOnly: true,
	sameSite: 'lax' as const,
	secure: !dev,
	maxAge: SESSION_TTL_SECONDS
};
