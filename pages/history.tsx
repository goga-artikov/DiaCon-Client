import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_GLUCOSE_LOGS } from '@/apollo/query';
import Diary from '@/libs/components/glucose/Diary';
import PeriodSummary from '@/libs/components/glucose/PeriodSummary';
import AppLayout from '@/libs/components/layout/AppLayout';
import { ButtonLink } from '@/libs/components/ui/Button';
import Notice, { Loading } from '@/libs/components/ui/Notice';
import { MemberType } from '@/libs/enums/member.enum';
import { errorText, isNoProfile } from '@/libs/errors';
import { startOfDay } from '@/libs/format';
import { useRequiredMember } from '@/libs/hooks/useMember';
import { List } from '@/libs/types/common';
import { GlucoseLog } from '@/libs/types/glucose';

export default function History() {
	const member = useRequiredMember(MemberType.USER);
	const [period, setPeriod] = useState(7);
	const periodsRange = useMemo(() => {
		const today = startOfDay(new Date());
		return {
			start: new Date(today.getFullYear(), today.getMonth(), today.getDate() - period + 1).toISOString(),
			end: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString(),
		};
	}, [period]);
	const { data, error, loading } = useQuery<{ getGlucoseLogs: List<GlucoseLog> }>(GET_GLUCOSE_LOGS, {
		skip: !member,
		variables: { input: { page: 1, limit: 500, search: { periodsRange } } },
		fetchPolicy: 'cache-and-network',
	});
	const logs = data?.getGlucoseLogs.list ?? [];

	return (
		<AppLayout>
			<div className="mx-auto flex max-w-4xl flex-col gap-5 px-5 py-6">
				<h1 className="text-3xl font-normal tracking-tight">Tarix</h1>
				{isNoProfile(error) ? (
					<Notice
						title="Avval profilingizni to‘ldiring"
						action={<ButtonLink href="/profile">Profilni to‘ldirish</ButtonLink>}
					/>
				) : (
					member && (
						<>
							<PeriodSummary period={period} onPeriodChange={setPeriod} />
							{error && <Notice title="Yozuvlar ochilmadi">{errorText(error)}</Notice>}
							{loading && !data && <Loading />}
							{logs.length > 0 && <Diary logs={logs} />}
							{data && logs.length === 0 && (
								<Notice title="Bu davrda yozuv yo‘q" action={<ButtonLink href="/log">Qand kiritish</ButtonLink>} />
							)}
						</>
					)
				)}
			</div>
		</AppLayout>
	);
}
