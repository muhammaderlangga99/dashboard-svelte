<script lang="ts">
	import CircleCheckIcon from '@lucide/svelte/icons/circle-check';
	import InfoIcon from '@lucide/svelte/icons/info';
	import OctagonXIcon from '@lucide/svelte/icons/octagon-x';
	import TriangleAlertIcon from '@lucide/svelte/icons/triangle-alert';
	import XIcon from '@lucide/svelte/icons/x';
	import { Button } from '$lib/components/ui/button';

	export type NotificationVariant = 'success' | 'error' | 'warning' | 'info';

	type NotificationToastProps = {
		variant: NotificationVariant;
		message: string;
		description?: string;
		closeToast?: () => void;
	};

	const variantClasses: Record<NotificationVariant, string> = {
		success: 'bg-green-50 border-green-300 text-green-800',
		error: 'bg-red-50 border-red-300 text-red-800',
		warning: 'bg-yellow-50 border-yellow-300 text-yellow-800',
		info: 'bg-blue-50 border-blue-300 text-blue-800',
	};

	let { variant, message, description, closeToast }: NotificationToastProps = $props();
</script>

<div class={`w-full rounded-xl border p-3 shadow-sm ${variantClasses[variant]}`}>
	<div class="flex items-center gap-3">
		<div class="shrink-0">
			{#if variant === 'success'}
				<CircleCheckIcon class="size-5" />
			{:else if variant === 'error'}
				<OctagonXIcon class="size-5" />
			{:else if variant === 'warning'}
				<TriangleAlertIcon class="size-5" />
			{:else}
				<InfoIcon class="size-5" />
			{/if}
		</div>
		<div class="min-w-0 flex-1">
			<p class="text-sm font-semibold leading-5">{message}</p>
			{#if description}
				<p class="mt-0.5 text-xs leading-5 opacity-90">{description}</p>
			{/if}
		</div>
		<Button
			variant="ghost"
			size="icon"
			class="size-8 rounded-lg"
			aria-label="Close notification"
			onclick={() => closeToast?.()}
		>
			<XIcon class="size-4" />
		</Button>
	</div>
</div>
