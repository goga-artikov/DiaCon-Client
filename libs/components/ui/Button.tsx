import Link from 'next/link';
import { ComponentProps } from 'react';

type Tone = 'solid' | 'glass' | 'plain';

const tones: Record<Tone, string> = {
	solid: 'bg-ink px-6 text-white hover:bg-deep',
	glass: 'bg-white/70 px-6 text-ink hover:bg-white',
	plain: 'text-deep underline underline-offset-4 hover:text-ink',
};

const base =
	'inline-flex min-h-12 items-center justify-center gap-2 rounded-full text-base font-medium transition-colors aria-disabled:opacity-60';

export const buttonClass = (tone: Tone = 'solid', className = '') => `${base} ${tones[tone]} ${className}`;

export function ButtonLink({ tone, className, ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
	return <Link {...props} className={buttonClass(tone, className)} />;
}

export default function Button({
	tone,
	busy = false,
	className,
	onClick,
	...props
}: ComponentProps<'button'> & { tone?: Tone; busy?: boolean }) {
	return (
		<button
			type="button"
			{...props}
			aria-disabled={busy}
			onClick={busy ? (event) => event.preventDefault() : onClick}
			className={buttonClass(tone, className)}
		/>
	);
}
