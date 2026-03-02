<script lang="ts">
	import DashboardShell from '$lib/components/dashboard/dashboard-shell.svelte';

	let { data, children } = $props();
</script>

<DashboardShell greetingName={data.user?.name ?? 'User'}>
	{@render children()}
</DashboardShell>

