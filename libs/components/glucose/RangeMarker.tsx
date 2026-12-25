import { defineLevel, levelColor } from './level';

interface Props {
	value: number | null;
	min: number;
	max: number;
	size?: 'small' | 'large';
}

const scale = { from: 1, to: 18 };
const percent = (value: number) => {
	const clamped = Math.min(scale.to, Math.max(scale.from, value));
	return ((clamped - scale.from) / (scale.to - scale.from)) * 100;
};

export default function RangeMarker({ value, min, max, size = 'small' }: Props) {
	const large = size === 'large';
	const dot = large ? 26 : 14;

	return (
		<div aria-hidden="true" className="relative w-full" style={{ height: dot + 4 }}>
			<div className={`absolute inset-x-0 top-1/2 -translate-y-1/2 bg-[#dfe9ec] ${large ? 'h-3' : 'h-1.5'}`} />
			<div
				className={`absolute top-1/2 -translate-y-1/2 bg-[#8fdcbd] ${large ? 'h-6' : 'h-3'}`}
				style={{ left: `${percent(min)}%`, width: `${percent(max) - percent(min)}%` }}
			/>
			{value !== null && (
				<div
					className="follow absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-white"
					style={{
						left: `${percent(value)}%`,
						width: dot,
						height: dot,
						borderWidth: large ? 4 : 2,
						background: levelColor[defineLevel(value, min, max)],
					}}
				/>
			)}
		</div>
	);
}
