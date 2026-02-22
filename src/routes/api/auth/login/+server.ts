import { z } from 'zod';
import type { RequestHandler } from './$types';
import { authenticateUser } from '$lib/server/services/auth.service';
import { createSessionToken, sessionCookieName, sessionCookieOptions } from '$lib/server/auth/session';
import { err, ok } from '$lib/server/api/response';
import { readPayload } from '$lib/server/api/body';

const schema = z.object({
	email: z.email().trim().toLowerCase(),
	password: z.string().min(1)
});

export const POST: RequestHandler = async ({ request, cookies }) => {
	const payload = await readPayload(request);
	if (!payload) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid request payload.');
	}

	const parsed = schema.safeParse(payload);
	if (!parsed.success) {
		return err(400, 'USER_VALIDATION_FAILED', 'Email and password are required.');
	}

	const user = await authenticateUser(parsed.data.email, parsed.data.password);
	if (!user) {
		return err(401, 'AUTH_INVALID_CREDENTIALS', 'Invalid email or password.');
	}

	cookies.set(sessionCookieName, createSessionToken(user.id), sessionCookieOptions);
	return ok({ user });
};
