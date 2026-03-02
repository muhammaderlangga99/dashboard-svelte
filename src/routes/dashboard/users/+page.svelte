<script lang="ts">
	import { onMount } from 'svelte';
	import { goto, replaceState } from '$app/navigation';
	import { ArrowLeft, LogOut } from '@lucide/svelte';
	import { Badge } from '$lib/components/ui/badge';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { notify } from '$lib/notify';
	import {
		Table,
		TableBody,
		TableCell,
		TableHead,
		TableHeader,
		TableRow
	} from '$lib/components/ui/table';

	type UserItem = {
		id: number;
		name: string;
		email: string;
		role: 'admin' | 'viewer';
		createdAt: string;
		password?: string;
	};

	type UsersResponse = {
		ok: boolean;
		data: {
			items: UserItem[];
			meta: {
				page: number;
				pageSize: number;
				total: number;
				totalPages: number;
			};
		} | null;
		error: {
			code: string;
			message: string;
		} | null;
	};

	type ApiEnvelope<T> = {
		ok: boolean;
		data: T | null;
		error: {
			code: string;
			message: string;
		} | null;
	};

	let users = $state<UserItem[]>([]);
	let page = $state(1);
	let pageSize = $state(10);
	let total = $state(0);
	let totalPages = $state(1);
	let query = $state('');
	let loading = $state(false);
	let message = $state('');

	let createName = $state('');
	let createEmail = $state('');
	let createRole = $state<'admin' | 'viewer'>('viewer');
	let createPassword = $state('');
	let creating = $state(false);
	let mutatingUserIds = $state<Set<number>>(new Set());

	async function readEnvelope<T>(response: Response): Promise<ApiEnvelope<T> | null> {
		try {
			return (await response.json()) as ApiEnvelope<T>;
		} catch {
			return null;
		}
	}

	function resolveErrorMessage(
		response: Response,
		envelope: ApiEnvelope<unknown> | null,
		fallback: string
	): string {
		if (envelope?.error?.message) {
			return envelope.error.message;
		}
		if (!response.ok) {
			return `${fallback} (HTTP ${response.status})`;
		}
		return fallback;
	}

	function setMutatingUser(userId: number, isMutating: boolean) {
		const next = new Set(mutatingUserIds);
		if (isMutating) {
			next.add(userId);
		} else {
			next.delete(userId);
		}
		mutatingUserIds = next;
	}

	function setUrl() {
		const params = new URLSearchParams();
		params.set('page', String(page));
		if (query.trim()) {
			params.set('q', query.trim());
		}
		replaceState(`?${params.toString()}`, {});
	}

	async function fetchUsers() {
		loading = true;
		message = '';
		try {
			const params = new URLSearchParams();
			params.set('page', String(page));
			params.set('pageSize', String(pageSize));
			if (query.trim()) {
				params.set('q', query.trim());
			}

			const response = await fetch(`/api/users?${params.toString()}`);
			const result = await readEnvelope<UsersResponse['data']>(response);
			if (!response.ok || !result?.ok || !result.data) {
				message = resolveErrorMessage(response, result, 'Failed to load users.');
				notify.error('Failed to load users', message);
				return;
			}

			users = result.data.items.map((item) => ({ ...item, password: '' }));
			page = result.data.meta.page;
			pageSize = result.data.meta.pageSize;
			total = result.data.meta.total;
			totalPages = result.data.meta.totalPages;
			setUrl();
		} catch {
			message = 'Network error while loading users.';
			notify.error('Network error', message);
		} finally {
			loading = false;
		}
	}

	async function createUser() {
		message = '';
		creating = true;
		try {
			const response = await fetch('/api/users', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					name: createName,
					email: createEmail,
					role: createRole,
					password: createPassword
				})
			});
			const result = await readEnvelope<Record<string, never>>(response);
			if (!response.ok || !result?.ok) {
				message = resolveErrorMessage(response, result, 'Failed to create user.');
				notify.error('Failed to create user', message);
				return;
			}

			createName = '';
			createEmail = '';
			createRole = 'viewer';
			createPassword = '';
			notify.success('User created successfully');
			await fetchUsers();
		} catch {
			message = 'Network error while creating user.';
			notify.error('Network error', message);
		} finally {
			creating = false;
		}
	}

	async function updateUser(user: UserItem) {
		message = '';
		setMutatingUser(user.id, true);
		try {
			const response = await fetch(`/api/users/${user.id}`, {
				method: 'PATCH',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					name: user.name,
					email: user.email,
					role: user.role,
					password: user.password || ''
				})
			});
			const result = await readEnvelope<Record<string, never>>(response);
			if (!response.ok || !result?.ok) {
				message = resolveErrorMessage(response, result, 'Failed to update user.');
				notify.error('Failed to update user', message);
				return;
			}

			user.password = '';
			notify.success(`User #${user.id} updated`);
		} catch {
			message = `Network error while updating user #${user.id}.`;
			notify.error('Network error', message);
		} finally {
			setMutatingUser(user.id, false);
		}
	}

	async function removeUser(userId: number) {
		message = '';
		setMutatingUser(userId, true);
		try {
			const response = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
			const result = await readEnvelope<Record<string, never>>(response);
			if (!response.ok || !result?.ok) {
				message = resolveErrorMessage(response, result, 'Failed to delete user.');
				notify.error('Failed to delete user', message);
				return;
			}

			notify.success(`User #${userId} deleted`);
			await fetchUsers();
		} catch {
			message = `Network error while deleting user #${userId}.`;
			notify.error('Network error', message);
		} finally {
			setMutatingUser(userId, false);
		}
	}

	async function doLogout() {
		await fetch('/api/auth/logout', { method: 'POST' });
		notify.info('You have been logged out');
		await goto('/login');
	}

	function nextPage() {
		if (page < totalPages) {
			page += 1;
			void fetchUsers();
		}
	}

	function prevPage() {
		if (page > 1) {
			page -= 1;
			void fetchUsers();
		}
	}

	function onSearch(event: SubmitEvent) {
		event.preventDefault();
		page = 1;
		void fetchUsers();
	}

	function onCreate(event: SubmitEvent) {
		event.preventDefault();
		void createUser();
	}

	onMount(() => {
		const params = new URLSearchParams(window.location.search);
		const p = Number(params.get('page') ?? '1');
		if (Number.isInteger(p) && p > 0) {
			page = p;
		}
		query = params.get('q') ?? '';
		void fetchUsers();
	});
</script>

<div class="space-y-4">
	<section class="rounded-2xl border bg-card p-3">
		<div class="flex flex-wrap items-center justify-between gap-2">
			<div class="flex items-center gap-2">
				<Button variant="outline" href="/dashboard" class="gap-2">
					<ArrowLeft class="size-4" />
					Back to Dashboard
				</Button>
				<Button type="button" variant="outline" class="gap-2" onclick={doLogout}>
					<LogOut class="size-4" />
					Logout
				</Button>
			</div>
			<form class="flex flex-wrap items-center gap-2" onsubmit={onSearch}>
				<Input bind:value={query} placeholder="Search name/email/role" class="w-[280px]" />
				<Button type="submit" variant="outline">Search</Button>
				<Button
					type="button"
					variant="ghost"
					onclick={() => {
						query = '';
						page = 1;
						void fetchUsers();
					}}>Reset</Button
				>
			</form>
		</div>
	</section>

	{#if message}
		<p class="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
			{message}
		</p>
	{/if}

	<section class="rounded-2xl border bg-card p-4">
		<h2 class="mb-3 text-lg font-semibold">Create User</h2>
		<form class="grid gap-3 lg:grid-cols-5" onsubmit={onCreate}>
			<Input bind:value={createName} placeholder="Full name" required />
			<Input bind:value={createEmail} type="email" placeholder="email@example.com" required />
			<select bind:value={createRole} class="h-9 rounded-md border bg-transparent px-3 text-sm">
				<option value="viewer">viewer</option>
				<option value="admin">admin</option>
			</select>
			<Input bind:value={createPassword} type="password" placeholder="Min 6 chars" required />
			<Button type="submit" disabled={creating}>{creating ? 'Creating...' : 'Create'}</Button>
		</form>
	</section>

	<section class="rounded-2xl border bg-card p-4">
		<div class="mb-3 flex items-center justify-between">
			<h2 class="text-lg font-semibold">User List</h2>
			<Badge variant="secondary">{total} total</Badge>
		</div>

		<div class="overflow-x-auto rounded-xl border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>ID</TableHead>
						<TableHead>Name</TableHead>
						<TableHead>Email</TableHead>
						<TableHead>Role</TableHead>
						<TableHead>Password</TableHead>
						<TableHead class="w-[220px]">Actions</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{#if loading}
						<TableRow>
							<TableCell colspan={6} class="text-center text-muted-foreground">Loading...</TableCell>
						</TableRow>
					{:else if users.length === 0}
						<TableRow>
							<TableCell colspan={6} class="text-center text-muted-foreground">No users found.</TableCell>
						</TableRow>
					{:else}
						{#each users as user}
							<TableRow>
								<TableCell>{user.id}</TableCell>
								<TableCell><Input bind:value={user.name} required /></TableCell>
								<TableCell><Input bind:value={user.email} type="email" required /></TableCell>
								<TableCell>
									<select bind:value={user.role} class="h-9 w-full rounded-md border bg-transparent px-3 text-sm">
										<option value="viewer">viewer</option>
										<option value="admin">admin</option>
									</select>
								</TableCell>
								<TableCell>
									<Input bind:value={user.password} type="password" placeholder="Leave blank to keep" />
								</TableCell>
								<TableCell>
									<div class="flex gap-2">
										<Button
											type="button"
											variant="secondary"
											size="sm"
											disabled={mutatingUserIds.has(user.id)}
											onclick={() => updateUser(user)}
											>{mutatingUserIds.has(user.id) ? 'Saving...' : 'Update'}</Button
										>
										<Button
											type="button"
											variant="destructive"
											size="sm"
											disabled={mutatingUserIds.has(user.id)}
											onclick={() => removeUser(user.id)}
											>{mutatingUserIds.has(user.id) ? 'Working...' : 'Delete'}</Button
										>
									</div>
								</TableCell>
							</TableRow>
						{/each}
					{/if}
				</TableBody>
			</Table>
		</div>

		<div class="mt-4 flex items-center justify-between text-sm text-muted-foreground">
			<span>Page {page} of {totalPages}</span>
			<div class="flex gap-2">
				<Button type="button" variant="outline" size="sm" disabled={page <= 1} onclick={prevPage}
					>Prev</Button
				>
				<Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onclick={nextPage}
					>Next</Button
				>
			</div>
		</div>
	</section>
</div>
