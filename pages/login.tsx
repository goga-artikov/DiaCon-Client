import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@apollo/client';
import { LOGIN } from '@/apollo/mutation';
import { saveAuth } from '@/libs/auth';
import AuthLayout from '@/libs/components/layout/AuthLayout';
import Button from '@/libs/components/ui/Button';
import { FormError } from '@/libs/components/ui/Notice';
import { errorText } from '@/libs/errors';

export default function Login() {
	const [nick, setNick] = useState('');
	const [password, setPassword] = useState('');
	const [problem, setProblem] = useState('');
	const [login, { loading }] = useMutation<{ login: { accessToken: string } }>(LOGIN);

	const submitHandler = async (event: FormEvent) => {
		event.preventDefault();
		if (loading) return;
		if (!nick.trim() || !password) return setProblem('Foydalanuvchi nomi va parolni kiriting.');
		try {
			const { data } = await login({ variables: { input: { memberNick: nick.trim(), memberPassword: password } } });
			if (data) saveAuth(data.login.accessToken);
		} catch (error) {
			setProblem(errorText(error));
		}
	};

	return (
		<AuthLayout title="Kirish">
			<form onSubmit={submitHandler} noValidate className="flex flex-col gap-4">
				<label className="flex flex-col gap-1.5">
					Foydalanuvchi nomi
					<input
						className="input"
						autoComplete="username"
						autoCapitalize="none"
						value={nick}
						onChange={(event) => setNick(event.target.value)}
					/>
				</label>
				<label className="flex flex-col gap-1.5">
					Parol
					<input
						className="input"
						type="password"
						autoComplete="current-password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
					/>
				</label>
				<FormError>{problem}</FormError>
				<Button type="submit" busy={loading}>
					Kirish
				</Button>
			</form>
			<p className="mt-5 text-center">
				Hisobingiz yo‘qmi?{' '}
				<Link href="/signup" className="text-deep font-medium underline underline-offset-4">
					Ro‘yxatdan o‘ting
				</Link>
			</p>
		</AuthLayout>
	);
}
