import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useReactiveVar } from '@apollo/client';
import { Search } from 'lucide-react';
import { GET_CLINICS } from '@/apollo/query';
import { authVar } from '@/apollo/store';
import ClinicCard from '@/libs/components/clinic/ClinicCard';
import AppLayout from '@/libs/components/layout/AppLayout';
import PublicLayout from '@/libs/components/layout/PublicLayout';
import Button from '@/libs/components/ui/Button';
import Notice, { Loading } from '@/libs/components/ui/Notice';
import { ClinicLocation, ClinicType } from '@/libs/enums/clinic.enum';
import { errorText } from '@/libs/errors';
import { clinicLocationLabel, clinicTypeLabel } from '@/libs/labels';
import { Clinic, ClinicsInquiry } from '@/libs/types/clinic';
import { List } from '@/libs/types/common';

const limit = 10;

const sorts = {
	rating: { label: 'Reytingi yuqori', sort: 'clinicRating', direction: 'DESC' },
	cheap: { label: 'Narxi arzon', sort: 'clinicPrice', direction: 'ASC' },
	new: { label: 'Yangi qo‘shilgan', sort: 'createdAt', direction: 'DESC' },
} as const;
type SortKey = keyof typeof sorts;

const pick = <Value extends string>(value: unknown, allowed: Value[]) => allowed.find((item) => item === value);

export default function Clinics() {
	const router = useRouter();
	const member = useReactiveVar(authVar);
	const Layout = member ? AppLayout : PublicLayout;

	const location = pick(router.query.location, Object.values(ClinicLocation));
	const type = pick(router.query.type, Object.values(ClinicType));
	const sort = pick(router.query.sort, Object.keys(sorts) as SortKey[]) ?? 'rating';
	const text = typeof router.query.text === 'string' ? router.query.text : '';
	const page = Math.max(1, Number(router.query.page) || 1);
	const [draft, setDraft] = useState('');

	useEffect(() => setDraft(text), [text]);

	const input: ClinicsInquiry = {
		page,
		limit,
		sort: sorts[sort].sort,
		direction: sorts[sort].direction,
		search: {
			...(location && { locationList: [location] }),
			...(type && { typeList: [type] }),
			...(text && { text }),
		},
	};
	const { data, error, loading } = useQuery<{ getClinics: List<Clinic> }>(GET_CLINICS, {
		skip: !router.isReady || member === undefined,
		variables: { input },
		fetchPolicy: 'cache-and-network',
	});
	const clinics = data?.getClinics.list ?? [];
	const total = data?.getClinics.metaCounter?.[0]?.total ?? 0;
	const pages = Math.ceil(total / limit);

	const setFilter = (patch: Record<string, string | number | undefined>) => {
		const next = { location, type, sort, text, page: undefined, ...patch };
		const query = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
		router.push({ pathname: '/clinics', query }, undefined, { shallow: true, scroll: false });
	};

	const searchHandler = (event: FormEvent) => {
		event.preventDefault();
		setFilter({ text: draft.trim() });
	};

	return (
		<Layout>
			<div className="bg-field">
				<div className="mx-auto max-w-6xl px-5 pt-8 pb-6">
					<h1 className="text-4xl font-normal tracking-tight">Klinika topish</h1>
					<form onSubmit={searchHandler} role="search" className="mt-5 flex max-w-xl gap-2">
						<input
							type="search"
							aria-label="Klinika nomi"
							placeholder="Klinika nomi"
							className="input rounded-full border-transparent px-5"
							value={draft}
							onChange={(event) => setDraft(event.target.value)}
						/>
						<button
							type="submit"
							aria-label="Qidirish"
							className="bg-ink hover:bg-deep inline-flex size-12 shrink-0 items-center justify-center rounded-full text-white"
						>
							<Search size={20} aria-hidden="true" />
						</button>
					</form>
					<div className="mt-4 grid gap-3 sm:grid-cols-3">
						<label className="flex flex-col gap-1 text-sm">
							Hudud
							<select
								className="input border-transparent"
								value={location ?? ''}
								onChange={(event) => setFilter({ location: event.target.value })}
							>
								<option value="">Hamma hududlar</option>
								{Object.values(ClinicLocation).map((item) => (
									<option key={item} value={item}>
										{clinicLocationLabel[item]}
									</option>
								))}
							</select>
						</label>
						<label className="flex flex-col gap-1 text-sm">
							Turi
							<select
								className="input border-transparent"
								value={type ?? ''}
								onChange={(event) => setFilter({ type: event.target.value })}
							>
								<option value="">Davlat va xususiy</option>
								{Object.values(ClinicType).map((item) => (
									<option key={item} value={item}>
										{clinicTypeLabel[item]}
									</option>
								))}
							</select>
						</label>
						<label className="flex flex-col gap-1 text-sm">
							Tartib
							<select
								className="input border-transparent"
								value={sort}
								onChange={(event) => setFilter({ sort: event.target.value })}
							>
								{(Object.keys(sorts) as SortKey[]).map((key) => (
									<option key={key} value={key}>
										{sorts[key].label}
									</option>
								))}
							</select>
						</label>
					</div>
				</div>
			</div>

			<div className="mx-auto max-w-6xl px-5 py-6">
				{error && !data && <Notice title="Klinikalar ochilmadi">{errorText(error)}</Notice>}
				{!data && !error && <Loading />}
				{data && clinics.length === 0 && !loading && (
					<Notice
						title={location || type || text ? 'Bunday klinika topilmadi' : 'Hali klinika qo‘shilmagan'}
						action={
							(location || type || text) && (
								<Button onClick={() => setFilter({ location: undefined, type: undefined, text: undefined })}>
									Filtrlarni tozalash
								</Button>
							)
						}
					>
						{location || type || text
							? 'Boshqa hududni tanlang yoki nomini qisqaroq yozing.'
							: 'Klinikalarni administrator qo‘shadi.'}
					</Notice>
				)}
				{clinics.length > 0 && (
					<>
						<p className="text-soft mb-4">{total} ta klinika</p>
						<div className="grid gap-4 lg:grid-cols-2">
							{clinics.map((clinic) => (
								<ClinicCard key={clinic._id} clinic={clinic} />
							))}
						</div>
					</>
				)}
				{pages > 1 && (
					<nav aria-label="Sahifalar" className="mt-8 flex items-center justify-center gap-4">
						{page > 1 && (
							<Button tone="plain" onClick={() => setFilter({ page: page - 1 })}>
								Oldingi
							</Button>
						)}
						<span>
							{page} / {pages}
						</span>
						{page < pages && (
							<Button tone="plain" onClick={() => setFilter({ page: page + 1 })}>
								Keyingi
							</Button>
						)}
					</nav>
				)}
			</div>
		</Layout>
	);
}
