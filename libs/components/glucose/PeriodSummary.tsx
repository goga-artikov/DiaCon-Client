import { useQuery } from '@apollo/client';
import { GET_GLUCOSE_STATS } from '@/apollo/query';
import { errorText } from '@/libs/errors';
import { formatGlucose } from '@/libs/format';
import { GlucoseStats } from '@/libs/types/glucose';
import { Loading } from '../ui/Notice';
import PeriodChart from './PeriodChart';
import PeriodSwitch from './PeriodSwitch';

interface Props {
	period: number;
	onPeriodChange: (period: number) => void;
	memberId?: string;
}

export default function PeriodSummary({ period, onPeriodChange, memberId }: Props) {
	const { data, previousData, error } = useQuery<{ getGlucoseStats: GlucoseStats }>(GET_GLUCOSE_STATS, {
		variables: { input: { period, memberId } },
		fetchPolicy: 'cache-and-network',
	});
	const stats = (data ?? previousData)?.getGlucoseStats;

	return (
		<section className="border-line rounded-3xl border bg-white pt-5">
			<div className="flex flex-wrap items-center justify-between gap-3 px-5">
				<h2 className="text-lg font-medium">Oxirgi kunlar</h2>
				<PeriodSwitch value={period} onChange={onPeriodChange} />
			</div>

			{error && !stats && <p className="text-high px-5 py-8">{errorText(error)}</p>}
			{!stats && !error && (
				<div className="px-5">
					<Loading />
				</div>
			)}
			{stats && stats.total === 0 && <p className="text-soft px-5 py-8">Bu davrda yozuv yo‘q.</p>}
			{stats && stats.total > 0 && (
				<>
					<p className="px-5 pt-4 text-base">
						<strong className="text-leaf font-semibold">{stats.inRangePercent}%</strong> yo‘lak ichida, o‘rtacha{' '}
						<strong className="font-semibold">{formatGlucose(stats.average ?? 0)}</strong> mmol/L
						{stats.highCount > 0 && (
							<>
								, <span className="text-high">{stats.highCount} marta yuqori</span>
							</>
						)}
						{stats.lowCount > 0 && (
							<>
								, <span className="text-low">{stats.lowCount} marta past</span>
							</>
						)}
					</p>
					<div className="pt-3 pb-2">
						<PeriodChart stats={stats} period={period} />
					</div>
				</>
			)}
		</section>
	);
}
