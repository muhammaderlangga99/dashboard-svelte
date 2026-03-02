<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import { slide } from 'svelte/transition';
	import type { SidebarMenuItem } from '$lib/config/sidebar-menu';
	import SidebarItemNode from './sidebar-item-node.svelte';

	type Props = {
		item: SidebarMenuItem;
		depth?: number;
		navigate: (href: string) => Promise<void>;
		isItemActive: (item: SidebarMenuItem) => boolean;
	};

	let { item, depth = 0, navigate, isItemActive }: Props = $props();

	let expanded = $state(false);

	const hasChildren = $derived((item.children?.length ?? 0) > 0);
	const activeItem = $derived(isItemActive(item));

	$effect(() => {
		if (hasChildren && activeItem) {
			expanded = true;
		}
	});

	async function onItemClick() {
		if (hasChildren) {
			expanded = !expanded;
			return;
		}
		if (item.href) {
			await navigate(item.href);
		}
	}
</script>

<div class="space-y-1">
	<button
		type="button"
		class={`group flex w-full min-w-0 items-center justify-between gap-2 rounded-xl text-left font-medium transition ${
			depth === 0
				? `h-10 px-3 text-[15px] ${
						activeItem
							? 'bg-gradient-to-r from-zinc-950 to-zinc-800 text-white'
							: 'text-muted-foreground hover:bg-accent'
					}`
				: `h-8 px-2 text-sm ${
						activeItem ? 'bg-accent/80 text-foreground' : 'text-muted-foreground hover:bg-accent/70'
					}`
		}`}
		onclick={onItemClick}
		aria-expanded={hasChildren ? expanded : undefined}
		aria-label={hasChildren ? `Toggle ${item.label} submenu` : undefined}
	>
		<span class="flex min-w-0 items-center gap-3">
			{#if depth === 0}
				<span
					class={`grid size-6 shrink-0 place-items-center rounded-md transition ${
						activeItem ? 'bg-white/12' : 'bg-muted'
					}`}
				>
					<item.icon class="size-3.5" />
				</span>
			{/if}
			<span class="truncate">{item.label}</span>
		</span>
		{#if hasChildren}
			<ChevronRight class={`size-4 shrink-0 transition-transform duration-200 ${expanded ? 'rotate-90' : ''}`} />
		{/if}
	</button>

	{#if hasChildren && expanded}
		<div
			class="space-y-1 border-l border-border/70 pl-2"
			style={`margin-left:${depth === 0 ? 32 : 20}px`}
			transition:slide={{ duration: 220, axis: 'y' }}
		>
			{#each item.children as child}
				<SidebarItemNode
					item={child}
					depth={depth + 1}
					{navigate}
					{isItemActive}
				/>
			{/each}
		</div>
	{/if}
</div>
