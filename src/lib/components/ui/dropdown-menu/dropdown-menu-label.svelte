<script lang="ts">
	import type { Snippet } from "svelte";
	import { cn } from "$lib/utils.js";

	type Props = {
		class?: string;
		inset?: boolean;
		children?: Snippet;
	};

	let {
		class: className,
		inset = false,
		children
	}: Props = $props();
</script>

<div data-slot="dropdown-menu-label" class={cn("px-2 py-1.5 text-sm font-semibold", inset && "pl-8", className)}>
	{@render children?.()}
</div>
