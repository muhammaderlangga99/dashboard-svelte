import {
	LayoutDashboard,
	Users,
	Building2,
	Tags,
	CircleCheckBig,
	Box,
	Mail,
	Plug,
	Settings
} from '@lucide/svelte';

type SidebarIcon = typeof LayoutDashboard;

export type SidebarMenuItem = {
	label: string;
	href?: string;
	icon: SidebarIcon;
	available: boolean;
	children?: SidebarMenuItem[];
};

export type SidebarMenuGroup = {
	key: string;
	title: string;
	items: SidebarMenuItem[];
};

export const sidebarMenuGroups: SidebarMenuGroup[] = [
	{
		key: 'dummy',
		title: 'Dummy Menu',
		items: [
			{
				label: 'Menu Biasa',
				href: '#',
				icon: LayoutDashboard,
				available: true
			},
			{
				label: 'Menu Dengan Sub Menu',
				href: '#',
				icon: Users,
				available: true,
				children: [
					{ label: 'Sub Menu A', href: '#', icon: Tags, available: true },
					{ label: 'Sub Menu B', href: '#', icon: CircleCheckBig, available: true }
				]
			},
			{
				label: 'Menu Dengan Sub Menu Level 2',
				icon: Building2,
				available: true,
				children: [
					{ label: 'Sub Menu Level 1', href: '#', icon: Box, available: true },
					{
						label: 'Sub Menu Bertingkat',
						icon: Plug,
						available: true,
						children: [
							{ label: 'Sub Menu Level 2-A', href: '#', icon: Mail, available: true },
							{
								label: 'Sub Menu Level 2-B',
								href: '#',
								icon: Settings,
								available: true
							}
						]
					}
				]
			}
		]
	},
	{
		key: 'marketing',
		title: 'Marketing',
		items: [
			{ label: 'Products', href: '#', icon: Box, available: true },
			{ label: 'Emails', href: '#', icon: Mail, available: true }
		]
	},
	{
		key: 'preferences',
		title: 'Preferences',
		items: [
			{ label: 'Integrations', href: '#', icon: Plug, available: true },
			{ label: 'Settings', href: '#', icon: Settings, available: true }
		]
	}
];
