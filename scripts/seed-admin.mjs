import { createPool } from 'mysql2/promise';
import { randomBytes, scryptSync } from 'node:crypto';

const dbConfig = {
	host: process.env.DB_HOST ?? '127.0.0.1',
	port: Number(process.env.DB_PORT ?? 3306),
	user: process.env.DB_USER ?? 'root',
	password: process.env.DB_PASSWORD ?? '',
	database: process.env.DB_NAME ?? 'dashboard_svelte'
};

const admin = {
	name: process.env.ADMIN_NAME ?? 'System Admin',
	email: (process.env.ADMIN_EMAIL ?? 'admin@dashboard.local').toLowerCase(),
	password: process.env.ADMIN_PASSWORD ?? 'Admin123!'
};

function hashPassword(password) {
	const salt = randomBytes(16);
	const hash = scryptSync(password, salt, 64);
	return `scrypt$${salt.toString('base64url')}$${hash.toString('base64url')}`;
}

async function ensureUsersTable(connection) {
	const [rows] = await connection.query(
		'SELECT COUNT(*) as c FROM information_schema.tables WHERE table_schema = ? AND table_name = ?',
		[dbConfig.database, 'users']
	);

	if (!Array.isArray(rows) || rows.length === 0 || Number(rows[0].c) === 0) {
		throw new Error(
			'Table `users` not found. Run migrations first with `pnpm db:migrate` using the same DB env.'
		);
	}
}

async function seedAdmin() {
	const pool = createPool({
		host: dbConfig.host,
		port: dbConfig.port,
		user: dbConfig.user,
		password: dbConfig.password,
		database: dbConfig.database,
		waitForConnections: true
	});

	const connection = await pool.getConnection();
	try {
		await ensureUsersTable(connection);

		const [existingRows] = await connection.query('SELECT id FROM users WHERE email = ? LIMIT 1', [
			admin.email
		]);
		const existing = Array.isArray(existingRows) ? existingRows[0] : null;

		if (!existing) {
			await connection.query(
				'INSERT INTO users (name, email, role, password_hash) VALUES (?, ?, ?, ?)',
				[admin.name, admin.email, 'admin', hashPassword(admin.password)]
			);
			console.log(`Created admin user: ${admin.email}`);
		} else {
			await connection.query('UPDATE users SET role = ? WHERE id = ?', ['admin', existing.id]);
			console.log(`Admin user already exists: ${admin.email}. Role enforced as admin.`);
		}
	} finally {
		connection.release();
		await pool.end();
	}
}

seedAdmin().catch((error) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
