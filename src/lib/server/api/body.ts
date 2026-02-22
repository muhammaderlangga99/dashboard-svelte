export async function readPayload(request: Request): Promise<Record<string, unknown> | null> {
	const contentType = request.headers.get('content-type')?.toLowerCase() ?? '';

	if (contentType.includes('application/json')) {
		try {
			const value = await request.json();
			if (value && typeof value === 'object') {
				return value as Record<string, unknown>;
			}
			return null;
		} catch {
			return null;
		}
	}

	if (
		contentType.includes('application/x-www-form-urlencoded') ||
		contentType.includes('multipart/form-data')
	) {
		try {
			const formData = await request.formData();
			return Object.fromEntries(formData.entries());
		} catch {
			return null;
		}
	}

	return null;
}
