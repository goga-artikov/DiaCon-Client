import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_MY_PATIENTS } from '@/apollo/query';
import RangeMarker from '@/libs/components/glucose/RangeMarker';
import { levelText } from '@/libs/components/glucose/level';
import AppLayout from '@/libs/components/layout/AppLayout';
import Notice, { Loading } from '@/libs/components/ui/Notice';
import { GlucoseLevel } from '@/libs/enums/glucose.enum';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText } from '@/libs/errors';
import { displayName, formatGlucose, formatWhen } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { diabetesTypeLabel, levelLabel } from '@/libs/labels';
import { List } from '@/libs/types/common';
import { HealthProfile } from '@/libs/types/health-profile';

function PatientGroup({ title, patients }: { title: string; patients: HealthProfile[] }) {
	if (!patients.length) return null;

	return (
		<section>
			<h2 className="mb-3 text-lg font-medium">
				{title} <span className="text-soft font-normal">{patients.length}</span>
			</h2>
			<ul className="border-line divide-line divide-y overflow-hidden rounded-3xl border bg-white">
				{patients.map(
					({ _id, memberId, memberData, diabetesType, glucoseTargetMin, glucoseTargetMax, lastGlucoseLog }) => (
						<li key={_id}>
							<Link
								href={`/patients/${memberId}`}
								className="hover:bg-mist grid grid-cols-[1fr_auto] items-center gap-x-5 gap-y-3 px-5 py-4 md:grid-cols-[13rem_1fr_12rem]"
							>
								<span className="min-w-0">
									<span className="block truncate font-medium">{displayName(memberData)}</span>
									<span className="text-soft text-sm">{diabetesTypeLabel[diabetesType]}</span>
								</span>
								<span className="order-last col-span-2 md:order-none md:col-span-1">
									<RangeMarker
										value={lastGlucoseLog?.glucoseValue ?? null}
										min={glucoseTargetMin}
										max={glucoseTargetMax}
									/>
								</span>
								<span className="text-right">
									{lastGlucoseLog ? (
										<>
											<span className={`block font-medium ${levelText[lastGlucoseLog.glucoseLevel]}`}>
												<span className="text-xl">{formatGlucose(lastGlucoseLog.glucoseValue)}</span>
												<span className="sr-only"> {levelLabel[lastGlucoseLog.glucoseLevel]}</span>
											</span>
											<span className="text-soft text-sm">{formatWhen(lastGlucoseLog.measuredAt)}</span>
										</>
									) : (
										<span className="text-soft text-sm">Yozuv yo‘q</span>
									)}
								</span>
							</Link>
						</li>
					),
				)}
			</ul>
		</section>
	);
}

export default function Patients() {
	const member = useRequiredMember(MemberType.DOCTOR);
	const { data, error } = useQuery<{ getMyPatients: List<HealthProfile> }>(GET_MY_PATIENTS, {
		skip: !member,
		variables: { input: { page: 1, limit: 100 } },
		fetchPolicy: 'cache-and-network',
	});
	const patients = data?.getMyPatients.list ?? [];
	const attention = patients.filter(({ lastGlucoseLog: log }) => log && log.glucoseLevel !== GlucoseLevel.NORMAL);
	const calm = patients.filter(({ lastGlucoseLog: log }) => log?.glucoseLevel === GlucoseLevel.NORMAL);
	const silent = patients.filter(({ lastGlucoseLog: log }) => !log);

	return (
		<AppLayout>
			<div className="mx-auto flex max-w-5xl flex-col gap-8 px-5 py-6">
				<h1 className="text-3xl font-normal tracking-tight">Bemorlar</h1>
				{error && !data && <Notice title="Ro‘yxat ochilmadi">{errorText(error)}</Notice>}
				{!data && !error && <Loading />}
				{data && patients.length === 0 && (
					<Notice title="Hali bemor yo‘q">
						Bemor profilida sizni shifokor qilib tanlasa, shu yerda paydo bo‘ladi.
					</Notice>
				)}
				<PatientGroup title="E’tibor kerak" patients={attention} />
				<PatientGroup title="Yo‘lak ichida" patients={calm} />
				<PatientGroup title="Hali yozuv kiritmagan" patients={silent} />
			</div>
		</AppLayout>
	);
}
