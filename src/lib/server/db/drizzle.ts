import { drizzle } from 'drizzle-orm/mysql2';
import { getDbPool } from './client';
import * as schema from './schema';

export const db = drizzle(getDbPool(), { schema, mode: 'default' });
