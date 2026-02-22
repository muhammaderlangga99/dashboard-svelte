import { z } from 'zod';
import type { RequestHandler } from './$types';
import { registerViewer } from '$lib/server/services/auth.service';
import { err, ok } from '$lib/server/api/response';
import { readPayload } from '$lib/server/api/body';

const schema = z.object({
	name: z.string().trim().min(2).max(120),
	email: z.email().trim().toLowerCase(),
	password: z.string().min(6).max(100)
});

export const POST: RequestHandler = async ({ request }) => {
	const payload = await readPayload(request);
	if (!payload) {
		return err(400, 'USER_VALIDATION_FAILED', 'Invalid request payload.');
	}

	const parsed = schema.safeParse(payload);
	if (!parsed.success) {
		return err(400, 'USER_VALIDATION_FAILED', 'Please fill all fields correctly.');
	}

	const result = await registerViewer(parsed.data);
	if (!result.ok && result.code === 'EMAIL_CONFLICT') {
		return err(409, 'USER_EMAIL_CONFLICT', 'Email is already registered.');
	}
	if (!result.ok) {
		return err(500, 'INTERNAL_ERROR', 'Registration failed. Please try again.');
	}

	return ok({ registered: true }, 201);
};
