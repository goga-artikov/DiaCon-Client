import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useMutation } from '@apollo/client';
import { SIGNUP } from '@/apollo/mutation';
import { saveAuth } from '@/libs/auth';
import AuthLayout from '@/libs/components/layout/AuthLayout';
import Button from '@/libs/components/ui/Button';
import { FormError } from '@/libs/components/ui/Notice';
import { errorText } from '@/libs/errors';

const findProblem = (nick: string, phone: string, password: string) => {
	if (nick.length < 3 || nick.length > 12) return 'Foydalanuvchi nomi 3 tadan 12 tagacha belgi bo‘lsin.';
	if (!/^\+?\d{9,13}$/.test(phone.replace(/[\s()-]/g, ''))) return 'Telefon raqamini to‘liq kiriting.';
	if (password.length < 5 || password.length > 12) return 'Parol 5 tadan 12 tagacha belgi bo‘lsin.';
	return '';
};

export default function Signup() {
	const [nick, setNick] = useState('');
	const [phone, setPhone] = useState('');
	const [password, setPassword] = useState('');
	const [problem, setProblem] = useState('');
	const [signup, { loading }] = useMutation<{ signup: { accessToken: string } }>(SIGNUP);

	const submitHandler = async (event: FormEvent) => {
		event.preventDefault();
		if (loading) return;
		const found = findProblem(nick.trim(), phone, password);
		setProblem(found);
		if (found) return;
		try {
			const { data } = await signup({
				variables: {
					input: { memberNick: nick.trim(), memberPhone: phone.replace(/[\s()-]/g, ''), memberPassword: password },
				},
			});
			if (data) saveAuth(data.signup.accessToken);
		} catch (error) {
			setProblem(errorText(error));
		}
	};

	return (
		<AuthLayout title="Ro‘yxatdan o‘tish" redirect="/profile">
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
					Telefon raqami
					<input
						className="input"
						type="tel"
						autoComplete="tel"
						placeholder="+998 90 123 45 67"
						value={phone}
						onChange={(event) => setPhone(event.target.value)}
					/>
				</label>
				<label className="flex flex-col gap-1.5">
					Parol
					<input
						className="input"
						type="password"
						autoComplete="new-password"
						value={password}
						onChange={(event) => setPassword(event.target.value)}
					/>
				</label>
				<FormError>{problem}</FormError>
				<Button type="submit" busy={loading}>
					Ro‘yxatdan o‘tish
				</Button>
			</form>
			<p className="mt-5 text-center">
				Hisobingiz bormi?{' '}
				<Link href="/login" className="text-deep font-medium underline underline-offset-4">
					Kiring
				</Link>
			</p>
		</AuthLayout>
	);
}
