import type { RequestHandler } from './$types';
import { ok } from '$lib/server/api/response';
import { requireAuth } from '$lib/server/api/guards';

export const GET: RequestHandler = async ({ locals }) => {
	const authError = requireAuth(locals);
	if (authError) {
		return authError;
	}

	return ok({ user: locals.user });
};
