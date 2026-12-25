import { ReactNode } from 'react';
import Link from 'next/link';
import { useReactiveVar } from '@apollo/client';
import { authVar } from '@/apollo/store';
import { homePath } from '@/libs/auth';
import { ButtonLink } from '../ui/Button';
import Logo from '../ui/Logo';

export function Disclaimer() {
	return (
		<p className="text-soft text-sm">
			DiaCon o‘quv loyihasi. U tibbiy maslahat bermaydi, davolanish bo‘yicha shifokoringizga murojaat qiling.
		</p>
	);
}

export default function PublicLayout({ children, onField = false }: { children: ReactNode; onField?: boolean }) {
	const member = useReactiveVar(authVar);

	return (
		<div className="flex min-h-screen flex-col">
			<header className={onField ? 'absolute inset-x-0 top-0 z-10' : 'border-line border-b bg-white'}>
				<div className="mx-auto flex h-18 max-w-6xl items-center justify-between gap-4 px-5">
					<Logo />
					<nav aria-label="Asosiy" className="flex items-center gap-1 sm:gap-4">
						<Link href="/clinics" className="hidden min-h-11 items-center px-2 hover:underline sm:inline-flex">
							Klinikalar
						</Link>
						{member ? (
							<ButtonLink href={homePath(member.memberType)}>Kabinetim</ButtonLink>
						) : (
							<>
								<Link
									href="/login"
									className="inline-flex min-h-11 items-center font-medium underline-offset-4 hover:underline sm:px-3 sm:font-normal"
								>
									Kirish
								</Link>
								<span className="hidden sm:block">
									<ButtonLink href="/signup">Ro‘yxatdan o‘tish</ButtonLink>
								</span>
							</>
						)}
					</nav>
				</div>
			</header>
			<main className="flex-1">{children}</main>
			<footer className="border-line border-t bg-white">
				<div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
					<Logo />
					<div className="max-w-md">
						<Disclaimer />
					</div>
				</div>
			</footer>
		</div>
	);
}
