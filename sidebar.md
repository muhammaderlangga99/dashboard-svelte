# Sidebar Flow (AI-Friendly)

This document explains how the dashboard sidebar is structured, rendered, and extended.

## Source of Truth
- Menu data is defined in `src/lib/config/sidebar-menu.ts`.
- Sidebar UI is rendered in `src/lib/components/dashboard/dashboard-shell.svelte`.
- Dashboard shell is mounted once in `src/routes/dashboard/+layout.svelte`.
- Dashboard pages (for example `/dashboard` and `/dashboard/users`) render only page content inside the persistent layout.

## Data Model
Menu data uses two levels:
- `SidebarMenuGroup`: top-level section (example: `Main Menu`, `Marketing`, `Preferences`).
- `SidebarMenuItem`: item inside a group.

`SidebarMenuItem` fields:
- `label`: display text.
- `href` (optional): route target.
- `icon`: lucide icon component.
- `available`: visibility flag.
- `children` (optional): nested level-2 submenu items.

## Visibility Rules
- Items with `available: false` are filtered out and not rendered.
- If a group has zero visible items, the group is hidden.
- If a parent has hidden children only, it is also removed unless the parent has its own valid `href`.

## Rendering Flow
1. Shell imports `sidebarMenuGroups` from config.
2. Shell runs recursive filtering (`filterAvailableItems`) to keep only visible nodes.
3. `src/routes/dashboard/+layout.svelte` wraps all `/dashboard/*` routes with `DashboardShell`.
4. Shell decides rendering mode:
   - `expanded`: grouped menu with static section titles.
   - `compact`: icon-only vertical navigation.
5. Each visible item is rendered:
   - If item has no `children`: it behaves like a normal menu link button.
   - If item has `children`: it supports level-2 expand/collapse with a chevron toggle.
6. Active route detection:
   - `isActive(href)` checks current path.
   - Parent item becomes active when itself or one of its children is active.
7. Auto-expand behavior:
   - Group title is a static non-clickable section label.
   - Submenu containing active child route is auto-opened.

## Interaction State
- `expandedSubmenus`: controls open level-2 submenu items.
- `sidebarCompact`: controls `expanded` vs `compact` sidebar mode.

States are maintained in `dashboard-shell.svelte`.

## Compact Sidebar Mode
- Compact mode is desktop-oriented and collapses sidebar into icon-only navigation.
- Toggle is available in top header (desktop), while mobile keeps drawer menu toggle.
- User preference is persisted in `localStorage` key:
  - `dashboard.sidebar.compact`
- In compact mode:
  - Group labels and nested accordion UI are hidden.
  - Visible routes are flattened into icon buttons.
  - Each icon has a `title` attribute for quick context.

## How to Add a New Sidebar Menu
Edit only `src/lib/config/sidebar-menu.ts`:
1. Add item to an existing group or create a new group.
2. Set `available: true`.
3. Provide `href` for direct navigation.
4. For nested menu, add `children` array.

Example:
```ts
{
	key: 'analytics',
	title: 'Analytics',
	items: [
		{
			label: 'Reports',
			href: '/dashboard/reports',
			icon: LayoutDashboard,
			available: true,
			children: [
				{ label: 'Monthly', href: '/dashboard/reports/monthly', icon: LayoutDashboard, available: true },
				{ label: 'Quarterly', href: '/dashboard/reports/quarterly', icon: LayoutDashboard, available: true }
			]
		}
	]
}
```

## Integration With Project Docs
- `AGENTS.md` references this file as the canonical sidebar flow guide.
- If sidebar behavior or data contract changes, update:
  - `sidebar.md` (this file)
  - `AGENTS.md` (cross-reference)
