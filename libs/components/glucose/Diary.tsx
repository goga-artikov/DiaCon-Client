import { formatDay, formatGlucose, formatTime, dayKey } from '@/libs/format';
import { GlucoseLevel, MeasureType } from '@/libs/enums/glucose.enum';
import { measureTypeLabel } from '@/libs/labels';
import { GlucoseLog } from '@/libs/types/glucose';
import { levelText } from './level';

export default function Diary({ logs }: { logs: GlucoseLog[] }) {
	const columns = Object.values(MeasureType).filter((type) => logs.some((log) => log.measureType === type));
	const days = new Map<string, GlucoseLog[]>();
	for (const log of logs) {
		const key = dayKey(new Date(log.measuredAt));
		days.set(key, [...(days.get(key) ?? []), log]);
	}

	return (
		<div className="border-line overflow-x-auto rounded-3xl border bg-white">
			<table className="w-full border-collapse text-left" style={{ minWidth: `${7.5 + columns.length * 7.5}rem` }}>
				<thead>
					<tr className="text-soft text-sm">
						<th scope="col" className="border-line sticky left-0 border-b bg-white px-5 py-3 font-normal">
							Kun
						</th>
						{columns.map((type) => (
							<th key={type} scope="col" className="border-line border-b border-l px-3 py-3 font-normal">
								{measureTypeLabel[type]}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{[...days.entries()].map(([key, dayLogs]) => (
						<tr key={key} className="align-top">
							<th
								scope="row"
								className="border-line sticky left-0 border-b bg-white px-5 py-3 font-medium whitespace-nowrap"
							>
								{formatDay(new Date(dayLogs[0].measuredAt))}
							</th>
							{columns.map((type) => (
								<td key={type} className="border-line border-b border-l px-3 py-2">
									{dayLogs
										.filter((log) => log.measureType === type)
										.map((log) => (
											<p key={log._id} className="flex items-baseline gap-2 py-1">
												<span
													className={`text-lg font-medium ${
														log.glucoseLevel === GlucoseLevel.NORMAL
															? ''
															: `${levelText[log.glucoseLevel]} rounded-full px-1.5 ring-2 ring-current`
													}`}
												>
													{formatGlucose(log.glucoseValue)}
												</span>
												<span className="text-soft text-xs">{formatTime(new Date(log.measuredAt))}</span>
											</p>
										))}
								</td>
							))}
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
