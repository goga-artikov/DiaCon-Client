import Link from 'next/link';

export default function Logo({ href = '/' }: { href?: string }) {
	return (
		<Link href={href} className="inline-flex items-center gap-2.5 text-lg font-medium tracking-tight">
			<svg width="34" height="26" viewBox="0 0 34 26" aria-hidden="true">
				<rect y="8" width="34" height="11" fill="#9fe3c8" />
				<path
					d="M3 16l7-3 6-10 6 11 9-2"
					fill="none"
					stroke="#0a2f38"
					strokeWidth="2.6"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</svg>
			DiaCon
		</Link>
	);
}
