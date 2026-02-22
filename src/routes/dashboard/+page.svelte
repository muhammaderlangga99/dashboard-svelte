<script lang="ts">
	import { onMount } from 'svelte';
	import { replaceState } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { notify } from '$lib/notify';

	let { data } = $props();

	onMount(() => {
		const url = new URL(window.location.href);
		if (url.searchParams.get('login') === '1') {
			notify.success('Welcome back', 'You are now logged in.');
			url.searchParams.delete('login');
			const search = url.searchParams.toString();
			replaceState(`${url.pathname}${search ? `?${search}` : ''}`, {});
		}
	});
</script>

<main class="mx-auto w-full max-w-4xl px-6 py-10">
	<header class="mb-6 flex items-center justify-between">
		<div>
			<h1 class="text-2xl font-semibold">Dashboard</h1>
			<p class="text-sm text-muted-foreground">Protected area. You are authenticated.</p>
		</div>
		<div class="flex gap-2">
			<Button href="/dashboard/users" variant="secondary">Manage Users</Button>
			<form method="POST" action="/logout">
				<Button type="submit" variant="outline">Logout</Button>
			</form>
		</div>
	</header>

	<section class="rounded-lg border p-6">
		<h2 class="text-lg font-medium">Session User</h2>
		<div class="mt-3 text-sm text-muted-foreground">
			<p><span class="font-medium text-foreground">ID:</span> {data.user?.id}</p>
			<p><span class="font-medium text-foreground">Name:</span> {data.user?.name}</p>
			<p><span class="font-medium text-foreground">Email:</span> {data.user?.email}</p>
			<p><span class="font-medium text-foreground">Role:</span> {data.user?.role}</p>
		</div>
	</section>
</main>
