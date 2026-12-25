import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from '@apollo/client';
import { ArrowLeft } from 'lucide-react';
import { UPDATE_GLUCOSE_TARGET } from '@/apollo/mutation';
import { GET_GLUCOSE_LOGS, GET_GLUCOSE_STATS, GET_HEALTH_PROFILE } from '@/apollo/query';
import { toastVar } from '@/apollo/store';
import Diary from '@/libs/components/glucose/Diary';
import PeriodSummary from '@/libs/components/glucose/PeriodSummary';
import AppLayout from '@/libs/components/layout/AppLayout';
import Button from '@/libs/components/ui/Button';
import Notice, { FormError, Loading } from '@/libs/components/ui/Notice';
import { glucoseLimit } from '@/libs/config';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText } from '@/libs/errors';
import { displayName, formatTarget } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { diabetesTypeLabel } from '@/libs/labels';
import { List } from '@/libs/types/common';
import { GlucoseLog } from '@/libs/types/glucose';
import { HealthProfile } from '@/libs/types/health-profile';

const toNumber = (text: string) => (text.trim() ? Number(text.trim().replace(',', '.')) : NaN);
const isAllowed = (value: number) => value >= glucoseLimit.min && value <= glucoseLimit.max;

function TargetForm({ profile }: { profile: HealthProfile }) {
	const [min, setMin] = useState(formatTarget(profile.glucoseTargetMin));
	const [max, setMax] = useState(formatTarget(profile.glucoseTargetMax));
	const [problem, setProblem] = useState('');
	const [updateTarget, { loading }] = useMutation(UPDATE_GLUCOSE_TARGET, {
		refetchQueries: [GET_HEALTH_PROFILE, GET_GLUCOSE_STATS],
	});

	useEffect(() => {
		setMin(formatTarget(profile.glucoseTargetMin));
		setMax(formatTarget(profile.glucoseTargetMax));
	}, [profile.glucoseTargetMin, profile.glucoseTargetMax]);

	const submitHandler = async (event: FormEvent) => {
		event.preventDefault();
		if (loading) return;
		const glucoseTargetMin = toNumber(min);
		const glucoseTargetMax = toNumber(max);
		if (!isAllowed(glucoseTargetMin) || !isAllowed(glucoseTargetMax)) {
			return setProblem(`Ikkala chegara ham ${glucoseLimit.min} dan ${glucoseLimit.max} gacha bo‘lsin.`);
		}
		if (glucoseTargetMin >= glucoseTargetMax) return setProblem('Pastki chegara yuqori chegaradan kichik bo‘lsin.');
		setProblem('');
		try {
			await updateTarget({ variables: { input: { memberId: profile.memberId, glucoseTargetMin, glucoseTargetMax } } });
			toastVar('Yo‘lak saqlandi');
		} catch (error) {
			setProblem(errorText(error));
		}
	};

	return (
		<form onSubmit={submitHandler} noValidate className="border-line rounded-3xl border bg-white px-5 pt-5 pb-2">
			<h2 className="text-lg font-medium">Bemorning yo‘lagi</h2>
			<p className="text-soft mt-1 text-sm">Yangi chegara keyingi o‘lchovlardan boshlab ishlaydi.</p>
			<div className="mt-4 flex flex-wrap items-end gap-3">
				<label className="flex w-28 flex-col gap-1 text-sm">
					Pastki, mmol/L
					<input inputMode="decimal" className="input" value={min} onChange={(event) => setMin(event.target.value)} />
				</label>
				<label className="flex w-28 flex-col gap-1 text-sm">
					Yuqori, mmol/L
					<input inputMode="decimal" className="input" value={max} onChange={(event) => setMax(event.target.value)} />
				</label>
				<Button type="submit" busy={loading}>
					Saqlash
				</Button>
			</div>
			<FormError>{problem}</FormError>
		</form>
	);
}

export default function Patient() {
	const router = useRouter();
	const member = useRequiredMember(MemberType.DOCTOR);
	const memberId = typeof router.query.id === 'string' ? router.query.id : undefined;
	const [period, setPeriod] = useState(14);
	const skip = !member || !memberId;
	const { data, error } = useQuery<{ getHealthProfile: HealthProfile }>(GET_HEALTH_PROFILE, {
		skip,
		variables: { memberId },
		fetchPolicy: 'cache-and-network',
	});
	const logsQuery = useQuery<{ getGlucoseLogs: List<GlucoseLog> }>(GET_GLUCOSE_LOGS, {
		skip,
		variables: { input: { page: 1, limit: 60, search: { memberId } } },
		fetchPolicy: 'cache-and-network',
	});
	const profile = data?.getHealthProfile;
	const logs = logsQuery.data?.getGlucoseLogs.list ?? [];

	return (
		<AppLayout>
			<div className="mx-auto flex max-w-5xl flex-col gap-5 px-5 py-6">
				<Link href="/patients" className="text-deep inline-flex min-h-11 items-center gap-2 self-start hover:underline">
					<ArrowLeft size={18} aria-hidden="true" />
					Bemorlar
				</Link>
				{error && !profile && <Notice title="Bemor ochilmadi">{errorText(error)}</Notice>}
				{!profile && !error && <Loading />}
				{profile && (
					<>
						<div>
							<h1 className="text-3xl font-normal tracking-tight">{displayName(profile.memberData)}</h1>
							<p className="text-soft mt-1">{diabetesTypeLabel[profile.diabetesType]}</p>
						</div>
						<PeriodSummary period={period} onPeriodChange={setPeriod} memberId={memberId} />
						<TargetForm profile={profile} />
						{logs.length > 0 && (
							<section>
								<h2 className="mb-3 text-lg font-medium">Kundalik</h2>
								<Diary logs={logs} />
							</section>
						)}
					</>
				)}
			</div>
		</AppLayout>
	);
}
