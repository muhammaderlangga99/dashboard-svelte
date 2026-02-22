import { eq } from 'drizzle-orm';
import { verifyPassword, hashPassword } from '$lib/server/auth/password';
import { db } from '$lib/server/db/drizzle';
import { users } from '$lib/server/db/schema';

export type AuthUser = {
	id: number;
	name: string;
	email: string;
	role: string;
};

type RegisterResult =
	| { ok: true }
	| {
			ok: false;
			code: 'EMAIL_CONFLICT' | 'UNKNOWN';
	  };

function isDuplicateEmail(error: unknown): boolean {
	return error instanceof Error && error.message.includes('Duplicate entry');
}

export async function getAuthUserById(userId: number): Promise<AuthUser | null> {
	const [user] = await db
		.select({
			id: users.id,
			name: users.name,
			email: users.email,
			role: users.role
		})
		.from(users)
		.where(eq(users.id, userId))
		.limit(1);

	return user ?? null;
}

export async function authenticateUser(email: string, password: string): Promise<AuthUser | null> {
	const [user] = await db
		.select({
			id: users.id,
			name: users.name,
			email: users.email,
			role: users.role,
			passwordHash: users.passwordHash
		})
		.from(users)
		.where(eq(users.email, email))
		.limit(1);

	if (!user || !verifyPassword(password, user.passwordHash)) {
		return null;
	}

	return {
		id: user.id,
		name: user.name,
		email: user.email,
		role: user.role
	};
}

export async function registerViewer(input: {
	name: string;
	email: string;
	password: string;
}): Promise<RegisterResult> {
	try {
		await db.insert(users).values({
			name: input.name,
			email: input.email,
			role: 'viewer',
			passwordHash: hashPassword(input.password)
		});
		return { ok: true };
	} catch (error) {
		if (isDuplicateEmail(error)) {
			return { ok: false, code: 'EMAIL_CONFLICT' };
		}
		return { ok: false, code: 'UNKNOWN' };
	}
}
