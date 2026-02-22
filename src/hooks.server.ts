import { redirect, type Handle } from '@sveltejs/kit';
import { readSessionToken, sessionCookieName, sessionCookieOptions } from '$lib/server/auth/session';
import { getAuthUserById } from '$lib/server/services/auth.service';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.user = null;

	const token = event.cookies.get(sessionCookieName);
	if (token) {
		const session = readSessionToken(token);
		if (session) {
			try {
				const user = await getAuthUserById(session.userId);

				if (user) {
					event.locals.user = user;
				} else {
					event.cookies.delete(sessionCookieName, sessionCookieOptions);
				}
			} catch {
				event.cookies.delete(sessionCookieName, sessionCookieOptions);
			}
		} else {
			event.cookies.delete(sessionCookieName, sessionCookieOptions);
		}
	}

	if (event.url.pathname.startsWith('/dashboard') && !event.locals.user) {
		throw redirect(303, '/login');
	}
	if (event.url.pathname.startsWith('/dashboard/users') && event.locals.user?.role !== 'admin') {
		throw redirect(303, '/dashboard');
	}

	return resolve(event);
};
