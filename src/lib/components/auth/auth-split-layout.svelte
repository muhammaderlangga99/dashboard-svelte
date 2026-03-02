<script lang="ts">
	let {
		title,
		subtitle,
		notice = '',
		children
	}: {
		title: string;
		subtitle: string;
		notice?: string;
		children: import('svelte').Snippet;
	} = $props();
</script>

<div class="flex min-h-screen w-full">
	<div class="left-panel w-full lg:w-1/2">
		<div class="flex h-full w-full items-center justify-center bg-background">
			<div class="w-full max-w-md space-y-6 px-8 py-10">
				<div class="space-y-5">
					<div class="flex items-center gap-2">
						<div class="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
							<span class="text-sm">✦</span>
						</div>
						<p class="text-xl font-semibold">erlangga</p>
					</div>

					<div class="space-y-1">
						<h1 class="text-2xl font-semibold">{title}</h1>
						<p class="text-sm text-muted-foreground">{subtitle}</p>
					</div>

					{#if notice}	
						<p class="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs text-emerald-700">
							{notice}
						</p>
					{/if}
				</div>

				{@render children()}
			</div>
		</div>
	</div>

	<div class="right-panel relative hidden lg:block lg:w-1/2">
		<div
			class="h-full w-full bg-cover bg-center"
			style="background-image: url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1600&q=80')"
		></div>
		<div class="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full bg-white/20 px-6 py-3 backdrop-blur-md">
			<p class="text-center text-xs text-white/80">© 2026 erlangga. All rights reserved.</p>
		</div>
	</div>
</div>
	