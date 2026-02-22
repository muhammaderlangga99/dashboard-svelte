import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SCRYPT_PREFIX = 'scrypt';

function scryptHash(password: string, salt: Buffer): Buffer {
	return scryptSync(password, salt, KEY_LENGTH);
}

export function hashPassword(password: string): string {
	const salt = randomBytes(16);
	const hash = scryptHash(password, salt);
	return `${SCRYPT_PREFIX}$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
	const [prefix, saltB64, hashB64] = storedHash.split('$');
	if (prefix !== SCRYPT_PREFIX || !saltB64 || !hashB64) {
		return false;
	}

	const salt = Buffer.from(saltB64, 'base64url');
	const stored = Buffer.from(hashB64, 'base64url');
	const computed = scryptHash(password, salt);

	if (stored.length !== computed.length) {
		return false;
	}

	return timingSafeEqual(stored, computed);
}
