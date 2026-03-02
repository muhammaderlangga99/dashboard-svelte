import { z } from 'zod';
import type { RequestHandler } from './$types';
import { err, ok } from '$lib/server/api/response';
import { readPayload } from '$lib/server/api/body';
import { deleteUser, updateUser } from '$lib/server/services/user.service';
import { requireAdmin } from '$lib/server/api/guards';
import { invalidateUsersListCache } from '$lib/server/cache/users-cache';

const roleSchema = z.enum(['admin', 'viewer']);

const updateSchema = z.object({
	name: z.string().trim().min(2).max(120),
	email: z.email().trim().toLowerCase(),
	role: roleSchema,
	password: z.string().max(100).optional()
});

function parseId(raw: string): number | null {
	const id = Number(raw);
	return Number.isInteger(id) && id > 0 ? id : null;
}

export const PATCH: RequestHandler = async ({ locals, request, params }) => {
	const authError = requireAdmin(locals);
	if (authError) {
		return authError;
	}

	const id = parseId(params.id);
	if (!id) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid user id.');
	}

	const payload = await readPayload(request);
	if (!payload) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid request payload.');
	}

	const parsed = updateSchema.safeParse(payload);
	if (!parsed.success) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid user payload.');
	}

	if (locals.user?.id === id && parsed.data.role !== 'admin') {
		return err(400, 'USER_VALIDATION_FAILED', 'Current user cannot remove own admin role.');
	}

	if (parsed.data.password && parsed.data.password.length < 6) {
		return err(400, 'USER_VALIDATION_FAILED', 'Password must be at least 6 characters when provided.');
	}

	const result = await updateUser({
		id,
		name: parsed.data.name,
		email: parsed.data.email,
		role: parsed.data.role,
		password: parsed.data.password || undefined
	});

	if (!result.ok && result.code === 'NOT_FOUND') {
		return err(404, 'USER_NOT_FOUND', 'User not found.');
	}
	if (!result.ok && result.code === 'EMAIL_CONFLICT') {
		return err(409, 'USER_EMAIL_CONFLICT', 'Email is already registered.');
	}
	if (!result.ok) {
		return err(500, 'INTERNAL_ERROR', 'Failed to update user.');
	}

	await invalidateUsersListCache();
	return ok({ updated: true });
};

export const DELETE: RequestHandler = async ({ locals, params }) => {
	const authError = requireAdmin(locals);
	if (authError) {
		return authError;
	}

	const id = parseId(params.id);
	if (!id) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid user id.');
	}

	if (locals.user?.id === id) {
		return err(400, 'USER_VALIDATION_FAILED', 'Current user cannot delete own account.');
	}

	const result = await deleteUser(id);
	if (!result.ok && result.code === 'NOT_FOUND') {
		return err(404, 'USER_NOT_FOUND', 'User not found.');
	}
	if (!result.ok) {
		return err(500, 'INTERNAL_ERROR', 'Failed to delete user.');
	}

	await invalidateUsersListCache();
	return ok({ deleted: true });
};
