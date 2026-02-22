import { count, desc, eq, like, or } from 'drizzle-orm';
import { db } from '$lib/server/db/drizzle';
import { users } from '$lib/server/db/schema';
import { hashPassword } from '$lib/server/auth/password';

type Role = 'admin' | 'viewer';

type MutationResult =
	| { ok: true }
	| {
			ok: false;
			code: 'NOT_FOUND' | 'EMAIL_CONFLICT' | 'UNKNOWN';
	  };

function isDuplicateEmail(error: unknown): boolean {
	return error instanceof Error && error.message.includes('Duplicate entry');
}

export async function listUsers(input: { page: number; pageSize: number; query: string }) {
	const offset = (input.page - 1) * input.pageSize;
	const q = input.query.trim();
	const whereClause = q
		? or(
				like(users.name, `%${q}%`),
				like(users.email, `%${q}%`),
				like(users.role, `%${q}%`)
			)
		: undefined;

	const [{ total }] = await db
		.select({ total: count(users.id) })
		.from(users)
		.where(whereClause);

	const rows = await db
		.select({
			id: users.id,
			name: users.name,
			email: users.email,
			role: users.role,
			createdAt: users.createdAt
		})
		.from(users)
		.where(whereClause)
		.orderBy(desc(users.id))
		.limit(input.pageSize)
		.offset(offset);

	return {
		rows,
		total,
		totalPages: Math.max(1, Math.ceil(total / input.pageSize))
	};
}

export async function createUser(input: {
	name: string;
	email: string;
	role: Role;
	password: string;
}): Promise<MutationResult> {
	try {
		await db.insert(users).values({
			name: input.name,
			email: input.email,
			role: input.role,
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

export async function updateUser(input: {
	id: number;
	name: string;
	email: string;
	role: Role;
	password?: string;
}): Promise<MutationResult> {
	const existing = await db.select({ id: users.id }).from(users).where(eq(users.id, input.id)).limit(1);
	if (existing.length === 0) {
		return { ok: false, code: 'NOT_FOUND' };
	}

	try {
		await db
			.update(users)
			.set({
				name: input.name,
				email: input.email,
				role: input.role,
				...(input.password ? { passwordHash: hashPassword(input.password) } : {})
			})
			.where(eq(users.id, input.id));
		return { ok: true };
	} catch (error) {
		if (isDuplicateEmail(error)) {
			return { ok: false, code: 'EMAIL_CONFLICT' };
		}
		return { ok: false, code: 'UNKNOWN' };
	}
}

export async function deleteUser(id: number): Promise<MutationResult> {
	const existing = await db.select({ id: users.id }).from(users).where(eq(users.id, id)).limit(1);
	if (existing.length === 0) {
		return { ok: false, code: 'NOT_FOUND' };
	}

	try {
		await db.delete(users).where(eq(users.id, id));
		return { ok: true };
	} catch {
		return { ok: false, code: 'UNKNOWN' };
	}
}
