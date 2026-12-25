import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { authVar } from '@/apollo/store';
import { homePath } from '@/libs/auth';
import Logo from '../ui/Logo';

interface Props {
	title: string;
	children: ReactNode;
	redirect?: string;
}

export default function AuthLayout({ title, children, redirect }: Props) {
	const router = useRouter();
	const member = useReactiveVar(authVar);

	useEffect(() => {
		if (member) router.replace(redirect ?? homePath(member.memberType));
	}, [member, redirect, router]);

	return (
		<main className="bg-field flex min-h-screen flex-col items-center px-5 py-8">
			<Logo />
			<div className="my-auto w-full max-w-md py-8">
				<h1 className="mb-6 text-4xl font-normal tracking-tight">{title}</h1>
				<div className="rounded-3xl bg-white/80 p-6">{children}</div>
			</div>
		</main>
	);
}
