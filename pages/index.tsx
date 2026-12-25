import { useState } from 'react';
import { useQuery, useReactiveVar } from '@apollo/client';
import { GET_CLINICS } from '@/apollo/query';
import { authVar } from '@/apollo/store';
import { homePath } from '@/libs/auth';
import ClinicCard from '@/libs/components/clinic/ClinicCard';
import RangeChart from '@/libs/components/glucose/RangeChart';
import RangeMarker from '@/libs/components/glucose/RangeMarker';
import { defineLevel, levelText } from '@/libs/components/glucose/level';
import PublicLayout from '@/libs/components/layout/PublicLayout';
import { ButtonLink } from '@/libs/components/ui/Button';
import { defaultTarget } from '@/libs/config';
import { formatGlucose } from '@/libs/format';
import { levelLabel } from '@/libs/labels';
import { Clinic } from '@/libs/types/clinic';
import { List } from '@/libs/types/common';

const { min, max } = defaultTarget;

const sampleDay = [
	{ at: 7, value: 5.8 },
	{ at: 9.5, value: 8.4 },
	{ at: 12.5, value: 6.2 },
	{ at: 14.5, value: 9.1 },
	{ at: 17.5, value: 6.6 },
];
const sampleTicks = [
	{ at: 7, label: '07:00' },
	{ at: 12.5, label: '12:30' },
	{ at: 17.5, label: '17:30' },
	{ at: 20.5, label: 'Hozir' },
];
const samplePatients = [
	{ name: 'Dilshod A.', value: 13.6 },
	{ name: 'Malika R.', value: 3.4 },
	{ name: 'Sobir T.', value: 7.2 },
	{ name: 'Nodira K.', value: 5.9 },
];

export default function Home() {
	const member = useReactiveVar(authVar);
	const [current, setCurrent] = useState(7.4);
	const level = defineLevel(current, min, max);
	const { data } = useQuery<{ getClinics: List<Clinic> }>(GET_CLINICS, {
		variables: { input: { page: 1, limit: 2, sort: 'clinicRating', direction: 'DESC', search: {} } },
	});
	const clinics = data?.getClinics.list ?? [];

	return (
		<PublicLayout onField>
			<section className="bg-field pt-28 pb-10 sm:pt-32">
				<div className="mx-auto max-w-6xl px-5">
					<h1 className="max-w-2xl text-[2.6rem] leading-[1.08] font-normal tracking-tight sm:text-6xl">
						Qandingiz yo‘lak ichida yursin
					</h1>
					<p className="mt-5 max-w-xl text-lg leading-relaxed">
						Har bir o‘lchovni yozib boring. DiaCon uni sizning me’yoringiz bilan solishtiradi, chetga chiqsa,
						shifokoringiz ham ko‘radi.
					</p>
					<div className="mt-7 flex flex-wrap gap-3">
						<ButtonLink href={member ? homePath(member.memberType) : '/signup'}>
							{member ? 'Kabinetga o‘tish' : 'Kundalik boshlash'}
						</ButtonLink>
						<ButtonLink tone="glass" href="/clinics">
							Klinika topish
						</ButtonLink>
					</div>
				</div>

				<div className="mt-2">
					<RangeChart
						points={[...sampleDay, { at: 20.5, value: current }]}
						min={min}
						max={max}
						from={5.5}
						to={22}
						ticks={sampleTicks}
						label={`Namuna: bir kunlik qand, hozirgi qiymat ${formatGlucose(current)}`}
						height={290}
						scaleTo={15}
					/>
				</div>

				<div className="mx-auto mt-6 flex max-w-6xl flex-col gap-3 px-5 sm:flex-row sm:items-center sm:gap-8">
					<label htmlFor="sample" className="shrink-0">
						Surib ko‘ring: hozirgi qand
					</label>
					<input
						id="sample"
						type="range"
						min={2.4}
						max={14}
						step={0.1}
						value={current}
						onChange={(event) => setCurrent(Number(event.target.value))}
						className="accent-ink h-11 w-full sm:max-w-sm"
					/>
					<p aria-live="polite" className="shrink-0 text-lg">
						<strong className="mr-3 text-2xl font-medium">{formatGlucose(current)}</strong>
						<span className={`font-medium ${levelText[level]}`}>{levelLabel[level]}</span>
					</p>
				</div>
			</section>

			<section className="mx-auto grid max-w-6xl gap-x-16 gap-y-12 px-5 py-16 md:grid-cols-2 md:items-center">
				<div>
					<h2 className="text-3xl font-normal tracking-tight">Shifokor kimga birinchi qarashni biladi</h2>
					<p className="text-soft mt-4 max-w-md text-lg leading-relaxed">
						Qandi yo‘lakdan chiqqan bemorlar ro‘yxat boshida turadi. Shifokor kundalikni ochib ko‘radi va har bir
						bemorga alohida chegara belgilaydi.
					</p>
				</div>
				<ul
					aria-label="Namuna: shifokorning bemorlari"
					className="border-line divide-line divide-y rounded-3xl border bg-white"
				>
					{samplePatients.map(({ name, value }) => (
						<li key={name} className="grid grid-cols-[6.5rem_1fr_3rem] items-center gap-4 px-5 py-4">
							<span>{name}</span>
							<RangeMarker value={value} min={min} max={max} />
							<span className={`text-right font-medium ${levelText[defineLevel(value, min, max)]}`}>
								{formatGlucose(value)}
							</span>
						</li>
					))}
				</ul>
			</section>

			{clinics.length > 0 && (
				<section className="mx-auto max-w-6xl px-5 pb-16">
					<div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
						<h2 className="text-3xl font-normal tracking-tight">Diabet klinikalari</h2>
						<ButtonLink tone="plain" href="/clinics">
							Hamma klinikalar
						</ButtonLink>
					</div>
					<div className="grid gap-4 lg:grid-cols-2">
						{clinics.map((clinic) => (
							<ClinicCard key={clinic._id} clinic={clinic} />
						))}
					</div>
				</section>
			)}
		</PublicLayout>
	);
}
