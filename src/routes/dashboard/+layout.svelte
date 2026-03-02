<script lang="ts">
	import DashboardShell from '$lib/components/dashboard/dashboard-shell.svelte';

	let { data, children } = $props();
</script>

<DashboardShell greetingName={data.user?.name ?? 'User'} greetingEmail={data.user?.email ?? 'user@example.com'}>
	{@render children()}
</DashboardShell>
