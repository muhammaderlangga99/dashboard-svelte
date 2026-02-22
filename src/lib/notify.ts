import { toast, type ExternalToast } from 'svelte-sonner';
import NotificationToast, {
	type NotificationVariant,
} from '$lib/components/notification/notification-toast.svelte';

type NotifyOptions = Omit<
	ExternalToast<typeof NotificationToast>,
	'componentProps' | 'description' | 'duration' | 'unstyled'
> & {
	duration?: number;
};

const DEFAULT_DURATION = 4000;

function show(
	variant: NotificationVariant,
	message: string,
	description?: string,
	options: NotifyOptions = {}
): string | number {
	const { duration = DEFAULT_DURATION, ...restOptions } = options;

	return toast.custom(NotificationToast, {
		...restOptions,
		duration,
		unstyled: true,
		componentProps: {
			variant,
			message,
			description,
		},
	});
}

export const notify = {
	success: (message: string, description?: string, options?: NotifyOptions) =>
		show('success', message, description, options),
	error: (message: string, description?: string, options?: NotifyOptions) =>
		show('error', message, description, options),
	warning: (message: string, description?: string, options?: NotifyOptions) =>
		show('warning', message, description, options),
	info: (message: string, description?: string, options?: NotifyOptions) =>
		show('info', message, description, options),
	dismiss: (id?: string | number) => toast.dismiss(id),
};

export type Notify = typeof notify;
