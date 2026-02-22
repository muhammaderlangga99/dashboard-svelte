import { z } from 'zod';
import type { RequestHandler } from './$types';
import { err, ok } from '$lib/server/api/response';
import { readPayload } from '$lib/server/api/body';
import { createUser, listUsers } from '$lib/server/services/user.service';
import { requireAdmin } from '$lib/server/api/guards';

const roleSchema = z.enum(['admin', 'viewer']);

const createSchema = z.object({
	name: z.string().trim().min(2).max(120),
	email: z.email().trim().toLowerCase(),
	role: roleSchema,
	password: z.string().min(6).max(100)
});

export const GET: RequestHandler = async ({ locals, url }) => {
	const authError = requireAdmin(locals);
	if (authError) {
		return authError;
	}

	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);
	const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize') ?? 10) || 10));
	const query = (url.searchParams.get('q') ?? '').trim();

	const result = await listUsers({ page, pageSize, query });
	return ok({
		items: result.rows,
		meta: {
			page,
			pageSize,
			total: result.total,
			totalPages: result.totalPages
		}
	});
};

export const POST: RequestHandler = async ({ locals, request }) => {
	const authError = requireAdmin(locals);
	if (authError) {
		return authError;
	}

	const payload = await readPayload(request);
	if (!payload) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid request payload.');
	}

	const parsed = createSchema.safeParse(payload);
	if (!parsed.success) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid user payload.');
	}

	const result = await createUser(parsed.data);
	if (!result.ok && result.code === 'EMAIL_CONFLICT') {
		return err(409, 'USER_EMAIL_CONFLICT', 'Email is already registered.');
	}
	if (!result.ok) {
		return err(500, 'INTERNAL_ERROR', 'Failed to create user.');
	}

	return ok({ created: true }, 201);
};
