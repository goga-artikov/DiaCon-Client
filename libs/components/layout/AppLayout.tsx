import { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { CalendarDays, Hospital, LucideIcon, Plus, Sun, User, Users } from 'lucide-react';
import { authVar } from '@/apollo/store';
import { homePath } from '@/libs/auth';
import { MemberType } from '@/libs/enums/member.enum';
import Logo from '../ui/Logo';
import { Disclaimer } from './PublicLayout';

interface NavItem {
	href: string;
	label: string;
	icon: LucideIcon;
	primary?: boolean;
}

const clinics: NavItem = { href: '/clinics', label: 'Klinikalar', icon: Hospital };
const profile: NavItem = { href: '/profile', label: 'Profil', icon: User };

const navigation: Record<MemberType, NavItem[]> = {
	[MemberType.USER]: [
		{ href: '/today', label: 'Bugun', icon: Sun },
		{ href: '/history', label: 'Tarix', icon: CalendarDays },
		{ href: '/log', label: 'Kiritish', icon: Plus, primary: true },
		clinics,
		profile,
	],
	[MemberType.DOCTOR]: [{ href: '/patients', label: 'Bemorlar', icon: Users }, clinics, profile],
	[MemberType.ADMIN]: [clinics, profile],
};

export default function AppLayout({ children }: { children: ReactNode }) {
	const router = useRouter();
	const member = useReactiveVar(authVar);
	const items = member ? navigation[member.memberType] : [];
	const isCurrent = (href: string) => router.pathname === href || router.pathname.startsWith(`${href}/`);

	return (
		<div className="md:flex">
			<aside className="border-line sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r bg-white p-5 md:flex">
				<Logo href={member ? homePath(member.memberType) : '/'} />
				<nav aria-label="Asosiy" className="mt-8 flex flex-col gap-1">
					{items.map(({ href, label, icon: Icon }) => (
						<Link
							key={href}
							href={href}
							aria-current={isCurrent(href) ? 'page' : undefined}
							className="text-soft hover:bg-mist aria-[current=page]:text-ink flex min-h-12 items-center gap-3 rounded-xl px-3 aria-[current=page]:bg-[#dcf5ea] aria-[current=page]:font-medium"
						>
							<Icon size={20} aria-hidden="true" />
							{label}
						</Link>
					))}
				</nav>
				<div className="mt-auto">
					<Disclaimer />
				</div>
			</aside>

			<main className="min-h-screen min-w-0 flex-1 pb-28 md:pb-10">{children}</main>

			<nav
				aria-label="Asosiy"
				className="border-line fixed inset-x-0 bottom-0 z-20 flex justify-around border-t bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
			>
				{items.map(({ href, label, icon: Icon, primary }) => (
					<Link
						key={href}
						href={href}
						aria-current={isCurrent(href) ? 'page' : undefined}
						className="text-soft aria-[current=page]:text-ink flex min-h-16 flex-1 flex-col items-center justify-end gap-1 pb-2 text-xs aria-[current=page]:font-semibold"
					>
						{primary ? (
							<span className="bg-ink ring-mist -mt-6 flex size-13 items-center justify-center rounded-full text-white ring-6">
								<Icon size={26} aria-hidden="true" />
							</span>
						) : (
							<Icon size={22} aria-hidden="true" />
						)}
						{label}
					</Link>
				))}
			</nav>
		</div>
	);
}
