import { ReactNode } from 'react';

interface Props {
	title: string;
	children?: ReactNode;
	action?: ReactNode;
}

export default function Notice({ title, children, action }: Props) {
	return (
		<div className="border-line flex flex-col items-start gap-3 rounded-3xl border bg-white p-6">
			<h2 className="text-lg font-medium">{title}</h2>
			{children && <p className="text-soft max-w-prose">{children}</p>}
			{action}
		</div>
	);
}

export function FormError({ children }: { children: ReactNode }) {
	return (
		<p aria-live="polite" className="text-high min-h-6 text-sm">
			{children}
		</p>
	);
}

export function Loading({ label = 'Yuklanmoqda' }: { label?: string }) {
	return (
		<p role="status" className="text-soft py-10">
			{label}…
		</p>
	);
}
