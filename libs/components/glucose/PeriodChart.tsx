import { useWidth } from '@/libs/hooks/useWidth';
import { formatGlucose, formatTarget, lastStatsDays } from '@/libs/format';
import { GlucoseStats } from '@/libs/types/glucose';
import { defineLevel, levelColor } from './level';

interface Props {
	stats: GlucoseStats;
	period: number;
	height?: number;
}

export default function PeriodChart({ stats, period, height = 240 }: Props) {
	const [ref, width] = useWidth<HTMLDivElement>(360);
	const { glucoseTargetMin: min, glucoseTargetMax: max } = stats;
	const byDate = new Map(stats.days.map((day) => [day.date, day]));
	const days = lastStatsDays(period);

	const top = Math.max(14, max + 2, (stats.highest ?? 0) + 1);
	const bottom = Math.min(2, min - 1, (stats.lowest ?? 2) - 1);
	const plotBottom = height - 30;
	const y = (value: number) => 10 + ((top - value) / (top - bottom)) * (plotBottom - 10);

	const left = 34;
	const step = (width - left - 8) / period;
	const bar = Math.max(3, Math.min(14, step * 0.42));
	const every = period <= 7 ? 1 : Math.ceil(period / Math.max(4, Math.floor((width - left) / 48)));

	const label = `Oxirgi ${period} kun: o‘rtacha ${stats.average === null ? 'yo‘q' : formatGlucose(stats.average)}, yo‘lak ${formatTarget(min)} dan ${formatTarget(max)} gacha`;

	return (
		<div ref={ref} style={{ height }}>
			<svg width={width} height={height} role="img" aria-label={label} className="block">
				<rect x="0" y={y(max)} width={width} height={y(min) - y(max)} fill="#c9f1e0" fillOpacity="0.7" />
				<text x="6" y={y(max) - 6} fontSize="13" fill="var(--color-soft)">
					{formatTarget(max)}
				</text>
				<text x="6" y={y(min) + 17} fontSize="13" fill="var(--color-soft)">
					{formatTarget(min)}
				</text>
				{days.map((day, index) => {
					const data = byDate.get(day.key);
					const center = left + step * index + step / 2;
					const showTick = (period - 1 - index) % every === 0;
					return (
						<g key={day.key}>
							{data && (
								<>
									<title>{`${day.day}: ${formatGlucose(data.lowest)} dan ${formatGlucose(data.highest)} gacha`}</title>
									<rect
										x={center - bar / 2}
										y={y(data.highest) - bar / 2}
										width={bar}
										height={y(data.lowest) - y(data.highest) + bar}
										rx={bar / 2}
										fill="var(--color-deep)"
										fillOpacity="0.28"
									/>
									<circle
										cx={center}
										cy={y(data.average)}
										r={Math.min(6, bar / 2 + 1)}
										fill={levelColor[defineLevel(data.average, min, max)]}
									/>
								</>
							)}
							{showTick && (
								<text x={center} y={height - 8} fontSize="13" textAnchor="middle" fill="var(--color-soft)">
									{period <= 7 ? day.weekday : day.day}
								</text>
							)}
						</g>
					);
				})}
			</svg>
		</div>
	);
}
