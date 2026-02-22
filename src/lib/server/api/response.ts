import { json } from '@sveltejs/kit';

type ApiError = {
	code: string;
	message: string;
};

export function ok<T>(data: T, status = 200) {
	return json(
		{
			ok: true,
			data,
			error: null
		},
		{ status }
	);
}

export function err(status: number, code: string, message: string) {
	const error: ApiError = { code, message };
	return json(
		{
			ok: false,
			data: null,
			error
		},
		{ status }
	);
}
