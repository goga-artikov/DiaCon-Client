import { useWidth } from '@/libs/hooks/useWidth';
import { formatGlucose, formatTarget } from '@/libs/format';
import { GlucoseLevel } from '@/libs/enums/glucose.enum';
import { defineLevel, levelColor } from './level';

export interface RangePoint {
	at: number;
	value: number;
}

interface Props {
	points: RangePoint[];
	min: number;
	max: number;
	from: number;
	to: number;
	ticks: { at: number; label: string }[];
	label: string;
	height?: number;
	inset?: number;
	scaleTo?: number;
}

export default function RangeChart({
	points,
	min,
	max,
	from,
	to,
	ticks,
	label,
	height = 260,
	inset = 24,
	scaleTo = 14,
}: Props) {
	const [ref, width] = useWidth<HTMLDivElement>(360);
	const values = points.map((point) => point.value);
	const top = Math.max(scaleTo, max + 2, ...values.map((value) => value + 2));
	const bottom = Math.min(2, min - 1, ...values.map((value) => value - 1));

	const plotTop = 12;
	const plotBottom = height - 30;
	const x = (at: number) => inset + ((at - from) / (to - from)) * (width - inset * 2);
	const y = (value: number) => plotTop + ((top - value) / (top - bottom)) * (plotBottom - plotTop);

	const last = points.length - 1;
	const line = points.map((point) => `${x(point.at)},${y(point.value)}`).join(' ');

	return (
		<div ref={ref} style={{ height }}>
			<svg width={width} height={height} role="img" aria-label={label} className="block">
				<rect x="0" y={y(max)} width={width} height={y(min) - y(max)} fill="#ffffff" fillOpacity="0.72" />
				<text x="12" y={y(max) - 7} fontSize="13" fill="var(--color-soft)">
					{formatTarget(max)}
				</text>
				<text x="12" y={y(min) + 18} fontSize="13" fill="var(--color-soft)">
					{formatTarget(min)}
				</text>

				<polyline
					points={line}
					fill="none"
					stroke="var(--color-ink)"
					strokeWidth="2.5"
					strokeLinecap="round"
					strokeLinejoin="round"
				/>

				{points.map((point, index) => {
					const level = defineLevel(point.value, min, max);
					const outside = level !== GlucoseLevel.NORMAL;
					const below = level === GlucoseLevel.LOW;
					const near = index < last && x(points[last].at) - x(point.at) < 34;
					return (
						<g key={point.at}>
							{index === last ? (
								<circle
									cx={x(point.at)}
									cy={y(point.value)}
									r="8"
									fill="#ffffff"
									stroke={levelColor[level]}
									strokeWidth="4"
								/>
							) : (
								<circle cx={x(point.at)} cy={y(point.value)} r={outside ? 6 : 4.5} fill={levelColor[level]} />
							)}
							{outside && !near && (
								<text
									x={x(point.at)}
									y={y(point.value) + (below ? 25 : -14)}
									fontSize="15"
									fontWeight="600"
									textAnchor="middle"
									fill={levelColor[level]}
								>
									{formatGlucose(point.value)}
								</text>
							)}
						</g>
					);
				})}

				{ticks.map((tick) => (
					<text key={tick.at} x={x(tick.at)} y={height - 8} fontSize="13" textAnchor="middle" fill="var(--color-soft)">
						{tick.label}
					</text>
				))}
			</svg>
		</div>
	);
}
