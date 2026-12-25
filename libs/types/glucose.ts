import { GlucoseLevel, MeasureType } from '../enums/glucose.enum';

export interface GlucoseLog {
	_id: string;
	glucoseValue: number;
	glucoseLevel: GlucoseLevel;
	measureType: MeasureType;
	glucoseNote: string | null;
	measuredAt: string;
}

export interface GlucoseDay {
	date: string;
	average: number;
	lowest: number;
	highest: number;
	total: number;
}

export interface GlucoseStats {
	total: number;
	average: number | null;
	lowest: number | null;
	highest: number | null;
	lowCount: number;
	normalCount: number;
	highCount: number;
	inRangePercent: number | null;
	glucoseTargetMin: number;
	glucoseTargetMax: number;
	days: GlucoseDay[];
}
