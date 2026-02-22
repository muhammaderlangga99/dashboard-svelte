import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { sessionCookieName, sessionCookieOptions } from '$lib/server/auth/session';

export const POST: RequestHandler = async ({ cookies }) => {
	cookies.delete(sessionCookieName, sessionCookieOptions);
	throw redirect(303, '/login');
};
