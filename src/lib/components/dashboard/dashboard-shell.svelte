<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import type { Snippet } from 'svelte';
	import {
		Menu,
		PanelLeft,
		PanelLeftClose,
		ChevronDown
	} from '@lucide/svelte';
	import { Button } from '$lib/components/ui/button';
	import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
	import { sidebarMenuGroups, type SidebarMenuItem } from '$lib/config/sidebar-menu';
	import SidebarItemNode from '$lib/components/dashboard/sidebar-item-node.svelte';

	type Props = {
		greetingName?: string;
		greetingEmail?: string;
		children?: Snippet;
	};

	let {
		greetingName = 'User',
		greetingEmail = 'user@example.com',
		children
	}: Props =
		$props();

	let mobileSidebarOpen = $state(false);
	let sidebarCompact = $state(false);
	let now = $state(new Date());

	function filterAvailableItems(items: SidebarMenuItem[]): SidebarMenuItem[] {
		return items
			.filter((item) => item.available)
			.map((item) => ({
				...item,
				children: item.children ? filterAvailableItems(item.children) : undefined
			}))
			.filter((item) => item.href || (item.children && item.children.length > 0));
	}

	const visibleMenuGroups = $derived(
		sidebarMenuGroups
			.map((group) => ({
				...group,
				items: filterAvailableItems(group.items)
			}))
			.filter((group) => group.items.length > 0)
	);

	function collectCompactItems(
		items: SidebarMenuItem[],
		prefix = ''
	): Array<{ key: string; label: string; href: string; icon: SidebarMenuItem['icon'] }> {
		const result: Array<{ key: string; label: string; href: string; icon: SidebarMenuItem['icon'] }> = [];
		for (const item of items) {
			const fullLabel = `${prefix}${item.label}`;
			if (item.href) {
				result.push({
					key: fullLabel,
					label: fullLabel,
					href: item.href,
					icon: item.icon
				});
			}
			if (item.children && item.children.length > 0) {
				result.push(...collectCompactItems(item.children, `${fullLabel} / `));
			}
		}
		return result;
	}

	const compactItems = $derived.by(() => {
		const items: Array<{ key: string; label: string; href: string; icon: SidebarMenuItem['icon'] }> = [];
		for (const group of visibleMenuGroups) {
			items.push(...collectCompactItems(group.items));
		}
		return items.filter((item, index, arr) => arr.findIndex((x) => x.key === item.key) === index);
	});

	onMount(() => {
		const saved = localStorage.getItem('dashboard.sidebar.compact');
		sidebarCompact = saved === '1';
		const timer = setInterval(() => {
			now = new Date();
		}, 1000);
		return () => clearInterval(timer);
	});

	function toggleCompact() {
		sidebarCompact = !sidebarCompact;
		localStorage.setItem('dashboard.sidebar.compact', sidebarCompact ? '1' : '0');
	}

	function isActive(href: string): boolean {
		const pathname = page.url.pathname;
		return href === '/dashboard' ? pathname === href : pathname.startsWith(href);
	}

	function isItemActive(item: SidebarMenuItem): boolean {
		const ownActive = item.href ? isActive(item.href) : false;
		const childActive = item.children?.some((child) => isItemActive(child)) ?? false;
		return ownActive || childActive;
	}

	async function navigate(href: string) {
		mobileSidebarOpen = false;
		await goto(href);
	}

	async function logout() {
		await fetch('/api/auth/logout', { method: 'POST' });
		await goto('/login');
	}

	const dateLabel = $derived(
		new Intl.DateTimeFormat('en-US', {
			weekday: 'long',
			month: 'long',
			day: '2-digit',
			year: 'numeric',
			timeZone: 'Asia/Jakarta'
		}).format(now)
	);

	const timeLabel = $derived(
		new Intl.DateTimeFormat('en-GB', {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false,
			timeZone: 'Asia/Jakarta'
		}).format(now)
	);
</script>

<div class="flex min-h-screen w-full bg-background text-foreground">
	<button
		type="button"
		class="fixed inset-0 z-30 bg-black/40 opacity-0 transition-opacity duration-300 ease-out pointer-events-none lg:hidden"
		class:pointer-events-auto={mobileSidebarOpen}
		class:opacity-100={mobileSidebarOpen}
		onclick={() => {
			mobileSidebarOpen = false;
		}}
		aria-label="Close sidebar"
	></button>

	<aside
		class="fixed left-0 top-0 z-40 h-screen border-r bg-sidebar transition-[width,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform lg:sticky lg:translate-x-0"
		class:animate-sidebar-fade-in-left={mobileSidebarOpen}
		class:w-[264px]={!sidebarCompact}
		class:w-[88px]={sidebarCompact}
		class:translate-x-0={mobileSidebarOpen}
		class:-translate-x-full={!mobileSidebarOpen}
	>
		<div class="flex h-[100px] items-center justify-between px-4">
			<button class="flex items-center text-center justify-center gap-2 w-full" type="button" onclick={() => navigate('/dashboard')}>
				<div class="flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800 text-white">
					<span class="text-xl">✦</span>
				</div>
				{#if !sidebarCompact}
					<p class="text-3xl font-semibold tracking-tight">erlangga</p>
				{/if}
			</button>
			<div class="flex items-center gap-1">
				<Button
					type="button"
					variant="ghost"
					size="icon"
					class="lg:hidden"
					onclick={() => {
						mobileSidebarOpen = false;
					}}
				>
					<Menu class="size-4" />
				</Button>
			</div>
		</div>

		<div class="h-[calc(100vh-100px)] overflow-y-auto px-3 py-5">
			{#if sidebarCompact}
				<nav class="flex flex-col items-center gap-2">
					{#each compactItems as item}
						<button
							type="button"
							class="grid size-10 place-items-center rounded-xl transition"
							class:bg-gradient-to-r={isActive(item.href)}
							class:from-zinc-950={isActive(item.href)}
							class:to-zinc-800={isActive(item.href)}
							class:text-white={isActive(item.href)}
							class:text-muted-foreground={!isActive(item.href)}
							class:hover:bg-accent={!isActive(item.href)}
							title={item.label}
							onclick={() => navigate(item.href)}
						>
							<item.icon class="size-4" />
						</button>
					{/each}
				</nav>
			{:else}
				<nav class="space-y-5 px-1">
					{#each visibleMenuGroups as group}
						<section class="space-y-1.5">
							<p class="px-1 py-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
								{group.title}
							</p>
							<div class="space-y-1.5">
								{#each group.items as item}
									<SidebarItemNode
										{item}
										{navigate}
										{isItemActive}
									/>
								{/each}
							</div>
						</section>
					{/each}
				</nav>
			{/if}
		</div>
	</aside>

	<div class="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-0">
		<header class="sticky top-0 z-20 flex h-[66px] items-center justify-between border-b bg-background/95 px-4 backdrop-blur lg:px-6">
			<div class="flex min-w-0 items-center gap-2">
				<Button
					type="button"
					variant="outline"
					size="icon"
					class="lg:hidden"
					onclick={() => {
						mobileSidebarOpen = true;
					}}
				>
					<Menu class="size-4" />
				</Button>
				<Button
					type="button"
					variant="outline"
					size="icon"
					class="hidden lg:inline-flex"
					onclick={toggleCompact}
					title={sidebarCompact ? 'Expand sidebar' : 'Compact sidebar'}
				>
					{#if sidebarCompact}
						<PanelLeft class="size-4" />
					{:else}
						<PanelLeftClose class="size-4" />
					{/if}
				</Button>
			</div>

			<div class="flex items-center gap-8">
				<div class="text-right text-xs">
					<p class="font-semibold leading-tight tracking-tight">{dateLabel}</p>
					<p class="text-muted-foreground">{timeLabel} WIB</p>
				</div>
				<div class="flex items-center justify-end">
					<DropdownMenu.Root>
						<DropdownMenu.Trigger
							class="hover:bg-accent hover:text-accent-foreground inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm transition sm:px-3"
						>
							<span class="truncate">Hi, {greetingName}!</span>
							<ChevronDown class="size-4" />
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="end" class="w-64">
							<DropdownMenu.Label class="space-y-0.5">
								<p class="text-sm font-semibold leading-tight">{greetingName}</p>
								<p class="text-muted-foreground text-xs font-normal">{greetingEmail}</p>
							</DropdownMenu.Label>
							<DropdownMenu.Separator />
							<DropdownMenu.Item
								onclick={() => {
									void goto('/dashboard');
								}}
							>
								Profile information
							</DropdownMenu.Item>
							<DropdownMenu.Item
								class="text-destructive focus:text-destructive"
								onclick={() => {
									void logout();
								}}
							>
								Logout
							</DropdownMenu.Item>
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				</div>
			</div>
		</header>

		<div class="flex-1 p-4 lg:p-6">{@render children?.()}</div>
	</div>
</div>
