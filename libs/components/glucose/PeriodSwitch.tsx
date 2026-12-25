import { glucosePeriods } from '@/libs/config';

interface Props {
	value: number;
	onChange: (period: number) => void;
}

export default function PeriodSwitch({ value, onChange }: Props) {
	return (
		<div role="group" aria-label="Davr" className="flex gap-1">
			{glucosePeriods.map((period) => (
				<button
					key={period}
					type="button"
					aria-pressed={value === period}
					onClick={() => onChange(period)}
					className="text-soft aria-pressed:bg-ink hover:bg-line min-h-10 rounded-full px-3.5 text-sm aria-pressed:text-white"
				>
					{period} kun
				</button>
			))}
		</div>
	);
}
