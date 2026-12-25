import { useEffect } from 'react';
import { useReactiveVar } from '@apollo/client';
import { toastVar } from '@/apollo/store';

export default function Toast() {
	const text = useReactiveVar(toastVar);

	useEffect(() => {
		if (!text) return;
		const timer = setTimeout(() => toastVar(null), 3500);
		return () => clearTimeout(timer);
	}, [text]);

	return (
		<div
			aria-live="polite"
			className="pointer-events-none fixed inset-x-0 bottom-28 z-50 md:bottom-8 flex justify-center px-4"
		>
			{text && <p className="bg-ink rounded-full px-5 py-3 text-sm text-white">{text}</p>}
		</div>
	);
}
