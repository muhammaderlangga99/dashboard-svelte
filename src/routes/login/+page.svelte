<script lang="ts">
	import { goto } from '$app/navigation';
	import Eye from '@lucide/svelte/icons/eye';
	import Mail from '@lucide/svelte/icons/mail';
	import AuthSplitLayout from '$lib/components/auth/auth-split-layout.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Checkbox } from '$lib/components/ui/checkbox';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { notify } from '$lib/notify';

	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let remember = $state(false);
	let submitting = $state(false);
	let message = $state('');

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		message = '';
		submitting = true;

		try {
			const response = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ email, password, remember })
			});
			const result = await response.json();
			if (!response.ok || !result.ok) {
				message = result?.error?.message ?? 'Login failed.';
				notify.error('Login failed', message);
				return;
			}
			notify.success('Login successful');
			await goto('/dashboard?login=1');
		} catch {
			message = 'Network error. Please try again.';
			notify.error('Network error', message);
		} finally {
			submitting = false;
		}
	}
</script>

<AuthSplitLayout
	title="Welcome Back!"
	subtitle="We are happy to see you again."
>
	<form class="space-y-4" onsubmit={onSubmit}>
		<div class="relative">
			<Input
				id="email"
				type="email"
				placeholder="Enter your email"
				required
				bind:value={email}
				class="h-12 rounded-full px-5 pr-10"
			/>
			<Mail class="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
		</div>

		<div class="relative">
			<Input
				id="password"
				type={showPassword ? 'text' : 'password'}
				placeholder="Enter your password"
				required
				bind:value={password}
				class="h-12 rounded-full px-5 pr-10"
			/>
			<Button
				type="button"
				variant="ghost"
				size="icon"
				class="absolute right-2 top-1/2 h-8 w-8 -translate-y-1/2 rounded-full"
				onclick={() => (showPassword = !showPassword)}
			>
				<Eye class="h-4 w-4 text-muted-foreground" />
				<span class="sr-only">Toggle password visibility</span>
			</Button>
		</div>

		<div class="flex items-center justify-between">
			<div class="flex items-center space-x-2">
				<Checkbox id="remember" bind:checked={remember} />
				<Label for="remember" class="text-sm text-muted-foreground">Remember me</Label>
			</div>
			<Button type="button" variant="link" class="h-auto p-0 text-sm text-blue-500">Forgot Password?</Button>
		</div>

		{#if message}
			<p class="text-sm text-destructive">{message}</p>
		{/if}

		<Button type="submit" class="h-12 w-full rounded-full text-base font-medium" disabled={submitting}>
			{submitting ? 'Signing in...' : 'Login'}
		</Button>
	</form>

	<p class="text-sm text-muted-foreground">
		Need an account? <a href="/register" class="underline underline-offset-4">Register</a>
	</p>
</AuthSplitLayout>
