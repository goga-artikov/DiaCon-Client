import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@apollo/client';
import { Trash2 } from 'lucide-react';
import { REMOVE_GLUCOSE_LOG } from '@/apollo/mutation';
import { GET_GLUCOSE_LOGS, GET_GLUCOSE_STATS, GET_HEALTH_PROFILE } from '@/apollo/query';
import { toastVar } from '@/apollo/store';
import PeriodSummary from '@/libs/components/glucose/PeriodSummary';
import RangeChart from '@/libs/components/glucose/RangeChart';
import { levelText } from '@/libs/components/glucose/level';
import AppLayout from '@/libs/components/layout/AppLayout';
import { ButtonLink } from '@/libs/components/ui/Button';
import Notice, { Loading } from '@/libs/components/ui/Notice';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText, isNoProfile } from '@/libs/errors';
import { displayName, formatDay, formatGlucose, formatTarget, formatTime, startOfDay } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { levelLabel, measureTypeLabel } from '@/libs/labels';
import { List } from '@/libs/types/common';
import { GlucoseLog } from '@/libs/types/glucose';
import { HealthProfile } from '@/libs/types/health-profile';

const hour = 60 * 60 * 1000;

export default function Today() {
	const member = useRequiredMember(MemberType.USER);
	const [period, setPeriod] = useState(7);
	const [dayStart] = useState(() => startOfDay(new Date()).getTime());
	const periodsRange = useMemo(
		() => ({ start: new Date(dayStart).toISOString(), end: new Date(dayStart + 24 * hour - 1).toISOString() }),
		[dayStart],
	);

	const profileQuery = useQuery<{ getHealthProfile: HealthProfile }>(GET_HEALTH_PROFILE, {
		skip: !member,
		fetchPolicy: 'cache-and-network',
	});
	const profile = profileQuery.data?.getHealthProfile;
	const logsQuery = useQuery<{ getGlucoseLogs: List<GlucoseLog> }>(GET_GLUCOSE_LOGS, {
		skip: !profile,
		variables: { input: { page: 1, limit: 50, direction: 'ASC', search: { periodsRange } } },
		fetchPolicy: 'cache-and-network',
	});
	const [removeLog] = useMutation(REMOVE_GLUCOSE_LOG, { refetchQueries: [GET_GLUCOSE_LOGS, GET_GLUCOSE_STATS] });

	const logs = logsQuery.data?.getGlucoseLogs.list ?? [];
	const last = logs.at(-1);

	const removeHandler = async (log: GlucoseLog) => {
		const time = formatTime(new Date(log.measuredAt));
		if (!window.confirm(`${time} dagi ${formatGlucose(log.glucoseValue)} yozuvi o‘chirilsinmi?`)) return;
		try {
			await removeLog({ variables: { glucoseLogId: log._id } });
			toastVar('Yozuv o‘chirildi');
		} catch (error) {
			toastVar(errorText(error));
		}
	};

	if (!member || (profileQuery.loading && !profile)) {
		return (
			<AppLayout>
				<div className="px-5">
					<Loading />
				</div>
			</AppLayout>
		);
	}

	if (!profile) {
		return (
			<AppLayout>
				<div className="mx-auto max-w-2xl px-5 py-10">
					{isNoProfile(profileQuery.error) ? (
						<Notice
							title="Avval profilingizni to‘ldiring"
							action={<ButtonLink href="/profile">Profilni to‘ldirish</ButtonLink>}
						>
							Diabet turini tanlang, shunda kundalik sizga mos yo‘lak bilan ochiladi.
						</Notice>
					) : (
						<Notice title="Ma’lumot ochilmadi">{errorText(profileQuery.error)}</Notice>
					)}
				</div>
			</AppLayout>
		);
	}

	const firstAt = logs.length ? new Date(logs[0].measuredAt).getTime() : dayStart + 6 * hour;
	const from = Math.min(dayStart + 6 * hour, firstAt);
	const ticks = [6, 12, 18].map((value) => ({
		at: dayStart + value * hour,
		label: `${String(value).padStart(2, '0')}:00`,
	}));

	return (
		<AppLayout>
			<section className="bg-field pt-6">
				<div className="mx-auto max-w-4xl px-5">
					<div className="flex items-baseline justify-between gap-4">
						<h1 className="text-lg font-medium">Bugun</h1>
						<p>{formatDay(new Date(dayStart))}</p>
					</div>
					{last ? (
						<div className="mt-5 flex flex-wrap items-end gap-x-4 gap-y-1">
							<p className="text-7xl leading-none font-normal tracking-tight">{formatGlucose(last.glucoseValue)}</p>
							<p className="pb-1 leading-snug">
								<span className={`block text-lg font-semibold ${levelText[last.glucoseLevel]}`}>
									{levelLabel[last.glucoseLevel]}
								</span>
								mmol/L, soat {formatTime(new Date(last.measuredAt))}
							</p>
						</div>
					) : (
						<div className="mt-5">
							<p className="text-4xl leading-tight font-normal tracking-tight">Bugun hali o‘lchov yo‘q</p>
							<p className="mt-2">
								Yo‘lagingiz {formatTarget(profile.glucoseTargetMin)} dan {formatTarget(profile.glucoseTargetMax)} mmol/L
								gacha.
							</p>
						</div>
					)}
				</div>
				<div className="mt-4 pb-3">
					<RangeChart
						points={logs.map((log) => ({ at: new Date(log.measuredAt).getTime(), value: log.glucoseValue }))}
						min={profile.glucoseTargetMin}
						max={profile.glucoseTargetMax}
						from={from}
						to={dayStart + 24 * hour}
						ticks={ticks}
						label={
							last
								? `Bugungi ${logs.length} ta o‘lchov, oxirgisi ${formatGlucose(last.glucoseValue)}`
								: 'Bugun o‘lchov yo‘q'
						}
						height={240}
						inset={34}
					/>
				</div>
			</section>

			<div className="mx-auto flex max-w-4xl flex-col gap-5 px-5 pt-5">
				<ButtonLink href="/log" className="w-full sm:w-auto sm:self-start">
					Qand kiritish
				</ButtonLink>

				{logsQuery.error && <Notice title="Yozuvlar ochilmadi">{errorText(logsQuery.error)}</Notice>}

				{logs.length > 0 && (
					<section className="border-line rounded-3xl border bg-white">
						<h2 className="px-5 pt-5 pb-1 text-lg font-medium">Bugungi yozuvlar</h2>
						<ul className="divide-line divide-y">
							{[...logs].reverse().map((log) => (
								<li key={log._id} className="flex items-center gap-4 py-2 pr-2 pl-5">
									<span className={`w-14 text-2xl font-medium ${levelText[log.glucoseLevel]}`}>
										{formatGlucose(log.glucoseValue)}
									</span>
									<span className="min-w-0 flex-1">
										{measureTypeLabel[log.measureType]}
										<span className="text-soft block text-sm break-words">
											{formatTime(new Date(log.measuredAt))}
											{log.glucoseNote && `, ${log.glucoseNote}`}
										</span>
									</span>
									<button
										type="button"
										onClick={() => removeHandler(log)}
										aria-label={`${formatTime(new Date(log.measuredAt))} yozuvini o‘chirish`}
										className="text-soft hover:text-high inline-flex size-11 items-center justify-center rounded-full"
									>
										<Trash2 size={18} aria-hidden="true" />
									</button>
								</li>
							))}
						</ul>
					</section>
				)}

				<PeriodSummary period={period} onPeriodChange={setPeriod} />

				<section className="border-line flex flex-wrap items-center justify-between gap-3 rounded-3xl border bg-white p-5">
					<div>
						<h2 className="text-lg font-medium">Shifokorim</h2>
						<p className="text-soft">
							{profile.doctorData
								? `${displayName(profile.doctorData)} kundaligingizni ko‘rib turadi`
								: 'Hali shifokor tanlanmagan'}
						</p>
					</div>
					<ButtonLink tone="plain" href="/profile">
						{profile.doctorData ? 'O‘zgartirish' : 'Shifokor tanlash'}
					</ButtonLink>
				</section>
			</div>
		</AppLayout>
	);
}
