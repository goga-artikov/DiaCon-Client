import { GlucoseLevel } from '@/libs/enums/glucose.enum';

export const levelColor: Record<GlucoseLevel, string> = {
	[GlucoseLevel.LOW]: 'var(--color-low)',
	[GlucoseLevel.NORMAL]: 'var(--color-ink)',
	[GlucoseLevel.HIGH]: 'var(--color-high)',
};

export const levelText: Record<GlucoseLevel, string> = {
	[GlucoseLevel.LOW]: 'text-low',
	[GlucoseLevel.NORMAL]: 'text-leaf',
	[GlucoseLevel.HIGH]: 'text-high',
};

export const defineLevel = (value: number, min: number, max: number) => {
	if (value < min) return GlucoseLevel.LOW;
	if (value > max) return GlucoseLevel.HIGH;
	return GlucoseLevel.NORMAL;
};
