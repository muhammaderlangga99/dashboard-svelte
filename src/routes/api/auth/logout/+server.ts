import type { RequestHandler } from './$types';
import { sessionCookieName, sessionCookieOptions } from '$lib/server/auth/session';
import { ok } from '$lib/server/api/response';

export const POST: RequestHandler = async ({ cookies }) => {
	cookies.delete(sessionCookieName, sessionCookieOptions);
	return ok({ loggedOut: true });
};
