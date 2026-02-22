import { err } from './response';

export function requireAuth(locals: App.Locals) {
	if (!locals.user) {
		return err(401, 'AUTH_UNAUTHENTICATED', 'Authentication required.');
	}
	return null;
}

export function requireAdmin(locals: App.Locals) {
	const authError = requireAuth(locals);
	if (authError) {
		return authError;
	}

	if (locals.user?.role !== 'admin') {
		return err(403, 'AUTH_FORBIDDEN', 'Admin access required.');
	}
	return null;
}
