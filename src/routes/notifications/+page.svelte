<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { notify } from '$lib/notify';
</script>

<div class="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center gap-4 px-6">
	<h1 class="text-2xl font-semibold">Notification Demo</h1>
	<p class="text-muted-foreground text-sm">Trigger each toast type below.</p>
	<div class="flex flex-wrap items-center justify-center gap-3">
		<Button onclick={() => notify.success('User updated successfully')}>
			Success Toast
		</Button>
		<Button
			variant="destructive"
			onclick={() => notify.error('Failed to update user', 'Please try again in a few moments.')}
		>
			Error Toast
		</Button>
		<Button
			variant="outline"
			onclick={() => notify.warning('Password is weak', 'Use at least 8 chars with symbols.')}
		>
			Warning Toast
		</Button>
		<Button variant="secondary" onclick={() => notify.info('New update available')}>
			Info Toast
		</Button>
	</div>
</div>
