import { statsUtcOffsetHours } from './config';
import { MemberPreview } from './types/member';

const months = [
	'yanvar',
	'fevral',
	'mart',
	'aprel',
	'may',
	'iyun',
	'iyul',
	'avgust',
	'sentabr',
	'oktabr',
	'noyabr',
	'dekabr',
];
const weekdays = ['Ya', 'Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha'];
const dayMs = 24 * 60 * 60 * 1000;

const pad = (value: number) => String(value).padStart(2, '0');

export const formatGlucose = (value: number) => (Math.round(value * 10) / 10).toFixed(1).replace('.', ',');

export const formatTarget = (value: number) => String(value).replace('.', ',');

export const formatPrice = (value: number) => `${String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so‘m`;

export const formatPhone = (phone: string) => phone.replace(/^\+?998(\d{2})(\d{3})(\d{2})(\d{2})$/, '+998 $1 $2 $3 $4');

export const formatDay = (date: Date) => `${date.getDate()}-${months[date.getMonth()]}`;

export const formatTime = (date: Date) => `${pad(date.getHours())}:${pad(date.getMinutes())}`;

export const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const formatWhen = (iso: string, now = new Date()) => {
	const date = new Date(iso);
	const days = Math.round((startOfDay(now).getTime() - startOfDay(date).getTime()) / dayMs);
	if (days === 0) return `Bugun, ${formatTime(date)}`;
	if (days === 1) return `Kecha, ${formatTime(date)}`;
	return `${formatDay(date)}, ${formatTime(date)}`;
};

export const lastStatsDays = (period: number, now = new Date()) => {
	const shifted = now.getTime() + statsUtcOffsetHours * 60 * 60 * 1000;
	return Array.from({ length: period }, (_, index) => {
		const date = new Date(shifted - (period - 1 - index) * dayMs);
		return {
			key: date.toISOString().slice(0, 10),
			weekday: weekdays[date.getUTCDay()],
			day: date.getUTCDate(),
		};
	});
};

export const displayName = (member?: Pick<MemberPreview, 'memberNick' | 'memberFullName'> | null) =>
	member?.memberFullName || member?.memberNick || 'Noma’lum';
