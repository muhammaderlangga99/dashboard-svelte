<script lang="ts">
	import { goto } from '$app/navigation';
	import Eye from '@lucide/svelte/icons/eye';
	import Mail from '@lucide/svelte/icons/mail';
	import User from '@lucide/svelte/icons/user';
	import AuthSplitLayout from '$lib/components/auth/auth-split-layout.svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { notify } from '$lib/notify';

	let name = $state('');
	let email = $state('');
	let password = $state('');
	let showPassword = $state(false);
	let submitting = $state(false);
	let message = $state('');

	async function onSubmit(event: SubmitEvent) {
		event.preventDefault();
		message = '';
		submitting = true;

		try {
			const response = await fetch('/api/auth/register', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({ name, email, password })
			});
			const result = await response.json();

			if (!response.ok || !result.ok) {
				message = result?.error?.message ?? 'Registration failed.';
				notify.error('Registration failed', message);
				return;
			}

			notify.success('Registration successful', 'Please sign in with your new account.');
			await goto('/login');
		} catch {
			message = 'Network error. Please try again.';
			notify.error('Network error', message);
		} finally {
			submitting = false;
		}
	}
</script>

<AuthSplitLayout title="Create Account" subtitle="Register before logging in to the dashboard.">
	<form method="POST" class="space-y-4" onsubmit={onSubmit}>
		<div class="relative">
			<Input
				id="name"
				name="name"
				placeholder="Enter your name"
				required
				bind:value={name}
				class="h-12 rounded-full px-5 pr-10"
			/>
			<User class="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
		</div>

		<div class="relative">
			<Input
				id="email"
				name="email"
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
				name="password"
				type={showPassword ? 'text' : 'password'}
				placeholder="Create your password"
				required
				minlength={6}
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

		{#if message}
			<p class="text-sm text-destructive">{message}</p>
		{/if}

		<Button type="submit" class="h-12 w-full rounded-full text-base font-medium" disabled={submitting}>
			{submitting ? 'Registering...' : 'Register'}
		</Button>
	</form>

	<p class="text-sm text-muted-foreground">
		Already have an account? <a href="/login" class="underline underline-offset-4">Sign in</a>
	</p>
</AuthSplitLayout>
